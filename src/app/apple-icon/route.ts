// Serve the navy/orange Ekanno "E" app icon at /apple-icon
// (previously 404, so Apple devices showed a generic icon).
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const iconUrl = new URL("/icon", request.url);
  const upstream = await fetch(iconUrl, { cache: "no-store" });
  if (!upstream.ok || !upstream.body) {
    return Response.redirect(iconUrl, 307);
  }
  return new Response(upstream.body, {
    headers: {
      "Content-Type": "image/png",
      "Cache-Control": "public, max-age=86400",
    },
  });
}
