import { z } from "zod";

export const BD_PHONE_REGEX = /^(?:\+?88)?01[3-9]\d{8}$/;

export const AddressSchema = z.object({
  fullName: z.string().trim().min(2).max(80),
  phone: z.string().trim().regex(BD_PHONE_REGEX, "Valid Bangladesh mobile number required"),
  division: z.string().trim().min(2).max(40),
  district: z.string().trim().min(2).max(40),
  area: z.string().trim().min(2).max(120), // "Union, Upazila" combined value
  addressLine: z.string().trim().min(3).max(200),
  isDefault: z.boolean().optional().default(false),
});

export const CheckoutSchema = z.object({
  addressId: z.string().uuid().or(z.string().min(1).max(80)),
  shippingId: z.string().min(1).max(60),
  paymentMethod: z.enum(["cod", "bkash", "nagad", "card"]).default("cod"),
  couponCode: z.string().trim().max(32).optional().nullable(),
  idempotencyKey: z.string().uuid(),
});

export const ReviewSchema = z.object({
  productId: z.string().min(1).max(80),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional().default(""),
});