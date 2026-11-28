"use client";

import { useEffect, useRef } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Api = (path: string, metode?: any, body?: any) => Promise<any>;
/* eslint-enable @typescript-eslint/no-explicit-any */

const TANPA_AKTIVITAS_MS = 10 * 60_000;
const PERIODE_MS = 90_000;

export function useModeCepat(api: Api, aktif: boolean) {
  const terakhir = useRef(Date.now());

  useEffect(() => {
    if (!aktif) return;
    const tandai = () => {
      terakhir.current = Date.now();
    };
    const peristiwa = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
    peristiwa.forEach((p) => window.addEventListener(p, tandai, { passive: true }));

    async function ping() {
      if (document.visibilityState !== "visible") return;
      if (Date.now() - terakhir.current > TANPA_AKTIVITAS_MS) return;
      try {
        await api("/api/admin/perintah", "PUT", {});
      } catch {
        /* abaikan */
      }
    }
    ping();
    const t = setInterval(ping, PERIODE_MS);
    return () => {
      clearInterval(t);
      peristiwa.forEach((p) => window.removeEventListener(p, tandai));
    };
  }, [api, aktif]);
}