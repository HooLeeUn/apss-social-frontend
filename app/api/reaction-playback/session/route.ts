import { NextRequest, NextResponse } from "next/server";
import { grantCookie, isPlaybackSameOrigin, playbackBackend, playbackPath, privateHeaders } from "../upstream";

export async function POST(request: NextRequest) {
  const reply = (status: number) => new NextResponse(null, { status, headers: privateHeaders });
  if (!isPlaybackSameOrigin(request)) return reply(403);

  const authorization = request.headers.get("Authorization");
  let value = "";
  let maxAge = 0;
  if (authorization) {
    if (!/^Token [a-f0-9]{40}$/i.test(authorization)) return reply(401);
    try {
      const response = await fetch(playbackBackend("session/"), {
        method: "POST",
        headers: { Authorization: authorization },
        cache: "no-store",
        redirect: "error",
        signal: request.signal,
      });
      if (!response.ok) return reply(response.status === 401 ? 401 : 502);
      const grant = await response.json();
      if (typeof grant.grant !== "string" || !Number.isInteger(grant.max_age) || grant.max_age <= 0 || grant.max_age > 300) {
        return reply(502);
      }
      value = grant.grant;
      maxAge = grant.max_age;
    } catch {
      return reply(502);
    }
  }

  const response = reply(204);
  response.cookies.set(grantCookie, value, {
    httpOnly: true,
    secure: (process.env.REACTION_PLAYBACK_ORIGIN || request.nextUrl.origin).startsWith("https://"),
    sameSite: "strict",
    path: playbackPath,
    maxAge,
  });
  return response;
}
