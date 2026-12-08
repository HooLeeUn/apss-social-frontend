"use client";

import { useEffect, useState, type ComponentPropsWithRef } from "react";
import { authStateEventName, getToken, preparePlaybackSession } from "../lib/auth";

const protectedPath = /^\/api\/reaction-playback\/\d+\/$/;

function usePlaybackSource(src: string | undefined) {
  const isProtected = !!src && protectedPath.test(src);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isProtected) return;
    let active = true;
    let requestVersion = 0;
    const refresh = async () => {
      const version = ++requestVersion;
      const ok = await preparePlaybackSession(getToken());
      if (active && requestVersion === version && ok) setReady(true);
    };
    const onAuthChange = () => {
      setReady(false);
      void refresh();
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === "token" || event.key === null) onAuthChange();
    };
    void refresh();
    const timer = window.setInterval(refresh, 30_000);
    window.addEventListener(authStateEventName, onAuthChange);
    window.addEventListener("storage", onStorage);
    window.addEventListener("focus", refresh);
    return () => {
      active = false;
      window.clearInterval(timer);
      window.removeEventListener(authStateEventName, onAuthChange);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("focus", refresh);
    };
  }, [isProtected]);

  return isProtected && !ready ? undefined : src;
}

export function ReactionVideo({ src, ...props }: Omit<ComponentPropsWithRef<"video">, "src"> & { src?: string }) {
  const playbackSource = usePlaybackSource(src);
  return <video {...props} src={playbackSource} />;
}
