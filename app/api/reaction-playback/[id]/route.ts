import type { NextRequest } from "next/server";
import { grantCookie, playbackBackend, privateHeaders } from "../upstream";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

const mediaHeaders = ["Accept-Ranges", "Content-Length", "Content-Range", "Content-Type", "X-Content-Type-Options"];

async function proxy(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d{1,19}$/.test(id)) return new Response(null, { status: 404, headers: privateHeaders });

  const headers = new Headers({ "Accept-Encoding": "identity" });
  const grant = request.cookies.get(grantCookie)?.value;
  if (grant) headers.set("X-Reaction-Playback-Grant", grant);
  for (const name of ["Range", "If-Range"]) {
    const value = request.headers.get(name);
    if (value) headers.set(name, value);
  }

  try {
    const response = await fetch(playbackBackend(`${id}/`), {
      method: request.method,
      headers,
      cache: "no-store",
      redirect: "error",
      signal: request.signal,
    });
    const outgoing = new Headers({ ...privateHeaders, "Cross-Origin-Resource-Policy": "same-origin" });
    if ([200, 206, 416].includes(response.status)) {
      for (const name of mediaHeaders) {
        const value = response.headers.get(name);
        if (value) outgoing.set(name, value);
      }
      return new Response(response.body, { status: response.status, headers: outgoing });
    }
    await response.body?.cancel();
    return new Response(null, { status: [401, 404].includes(response.status) ? response.status : 502, headers: outgoing });
  } catch {
    return new Response(null, { status: 502, headers: privateHeaders });
  }
}

export { proxy as GET, proxy as HEAD };
