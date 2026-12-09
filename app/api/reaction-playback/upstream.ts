import type { NextRequest } from "next/server";

export const grantCookie = "reccool_reaction_grant";
export const playbackPath = "/api/reaction-playback/";
export const privateHeaders = { "Cache-Control": "private, no-store, max-age=0" };

export function playbackBackend(path: string) {
  const base = process.env.REACTION_PLAYBACK_API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";
  return new URL(`${base.replace(/\/$/, "")}/reaction-playback/${path}`);
}

export function isPlaybackSameOrigin(request: NextRequest) {
  const origin = process.env.REACTION_PLAYBACK_ORIGIN || request.nextUrl.origin;
  return request.headers.get("Origin") === origin;
}
