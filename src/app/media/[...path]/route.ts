import { readBlobImage } from "@/lib/store";

/**
 * Serves photos uploaded through the admin portal when the Blob store is private.
 * File names are random UUIDs that never change, so responses can be cached for a year.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const pathname = path.join("/");
  if (!/^products\/[0-9a-f-]{36}\.(webp|jpg|png|avif)$/.test(pathname)) return new Response("Not found", { status: 404 });
  const res = await readBlobImage(pathname);
  if (!res || res.statusCode !== 200) return new Response("Not found", { status: 404 });
  return new Response(res.stream, {
    headers: {
      "Content-Type": res.blob.contentType,
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
