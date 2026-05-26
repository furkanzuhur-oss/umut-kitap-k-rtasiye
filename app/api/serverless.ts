/**
 * Vercel Serverless Function entry point.
 * Tüm /api/* isteklerini Hono uygulamasına iletir.
 */
import type { IncomingMessage, ServerResponse } from "node:http";

export const config = { maxDuration: 30 };

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  // Lazy import — cold start'ta modülü yükle
  const { default: app } = await import("./boot");

  const protocol = (req.headers["x-forwarded-proto"] as string) || "https";
  const host =
    (req.headers["x-forwarded-host"] as string) ||
    (req.headers["host"] as string) ||
    "localhost";
  const url = `${protocol}://${host}${req.url ?? "/"}`;

  // Stream body
  const chunks: Buffer[] = [];
  await new Promise<void>((resolve, reject) => {
    req.on("data", (chunk: Buffer) => chunks.push(chunk));
    req.on("end", resolve);
    req.on("error", reject);
  });

  const body =
    chunks.length > 0 && req.method !== "GET" && req.method !== "HEAD"
      ? Buffer.concat(chunks)
      : undefined;

  const request = new Request(url, {
    method: req.method ?? "GET",
    headers: new Headers(
      Object.entries(req.headers).reduce(
        (acc, [k, v]) => {
          if (v) acc[k] = Array.isArray(v) ? v.join(",") : v;
          return acc;
        },
        {} as Record<string, string>
      )
    ),
    body: body?.length ? body : undefined,
  });

  const response = await app.fetch(request);

  res.statusCode = response.status;
  response.headers.forEach((value, key) => {
    res.setHeader(key, value);
  });

  const buffer = Buffer.from(await response.arrayBuffer());
  res.end(buffer);
}
