import { NextRequest, NextResponse } from "next/server";
import { AddressSchema, CheckoutSchema } from "@/core/security/validators";
import { getSupabaseServerClient } from "@/infrastructure/supabase/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = CheckoutSchema.safeParse({
      addressId: body.addressId,
      shippingId: body.shippingId,
      paymentMethod: body.paymentMethod ?? "cod",
      couponCode: body.couponCode ?? null,
      idempotencyKey: body.idempotencyKey,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid checkout payload" },
        { status: 400 }
      );
    }

    const sb = await getSupabaseServerClient();
    if (!sb) {
      return NextResponse.json({ error: "Service unavailable" }, { status: 503 });
    }

    const { data: userRes } = await sb.auth.getUser();
    if (!userRes.user) {
      return NextResponse.json({ error: "Please log in to place wholesale orders" }, { status: 401 });
    }

    let resolvedAddressId = parsed.data.addressId;
    if (resolvedAddressId === "new-address" || resolvedAddressId === "local-address") {
      const addrParsed = AddressSchema.safeParse(body.address);
      if (!addrParsed.success) {
        return NextResponse.json(
          { error: addrParsed.error.issues[0]?.message ?? "Valid shipping address is required" },
          { status: 400 }
        );
      }
      const { data: insertedAddr, error: addrErr } = await sb
        .from("mall_addresses")
        .insert({
          user_id: userRes.user.id,
          full_name: addrParsed.data.fullName,
          phone: addrParsed.data.phone,
          division: addrParsed.data.division,
          district: addrParsed.data.district,
          area: addrParsed.data.area,
          address_line: addrParsed.data.addressLine,
          postal_code: null,
        })
        .select("id")
        .single();

      if (addrErr || !insertedAddr?.id) {
        return NextResponse.json({ error: addrErr?.message ?? "Could not save address" }, { status: 400 });
      }
      resolvedAddressId = String(insertedAddr.id);
    }

    const items = Array.isArray(body.items)
      ? body.items.slice(0, 50).map((i: Record<string, unknown>) => ({
          product_id: String(i.productId ?? ""),
          variant_id: i.variantId ? String(i.variantId) : null,
          quantity: Math.min(10000, Math.max(1, Number(i.quantity ?? 1))),
        }))
      : [];

    if (items.length === 0) {
      return NextResponse.json({ error: "Wholesale cart is empty" }, { status: 400 });
    }

    const { data, error } = await sb.rpc("place_wholesale_order", {
      p_address_id: resolvedAddressId,
      p_shipping_id: parsed.data.shippingId,
      p_method: parsed.data.paymentMethod,
      p_idempotency_key: parsed.data.idempotencyKey,
      p_items: items,
      p_coupon: parsed.data.couponCode ?? null,
    });

    if (error) {
      const m = error.message;
      const friendly =
        m.includes("cod_orders_frozen")
          ? "Cash on Delivery orders are temporarily paused by admin. Please try again later."
          : m.includes("below_wholesale_moq")
          ? "One or more items are below the wholesale minimum order quantity (MOQ)."
          : m.includes("wholesale_product_unavailable")
          ? "A wholesale item is not approved or currently unavailable."
          : m.includes("out_of_stock")
          ? "Requested wholesale quantity exceeds available stock."
          : m;
      return NextResponse.json({ error: friendly }, { status: 400 });
    }

    return NextResponse.json({ orderId: String(data) });
  } catch {
    return NextResponse.json({ error: "Wholesale checkout failed" }, { status: 500 });
  }
}