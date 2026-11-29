import { NextResponse } from "next/server";
import { adminDb } from "@/lib/firebaseAdmin";
import { cekDevice } from "@/lib/deviceAuth";
import { bersihId } from "@/lib/perintahServer";
import { prosesPoll } from "@/lib/poll";
import { POLL_CEPAT_MS, POLL_NORMAL_MS } from "@/lib/perintah";
import { SEMVER } from "@/lib/firmwareAturan";

export const runtime = "nodejs";

type Perintah = { id: string; aksi: string; param: string };

export async function GET(req: Request) {
  if (!cekDevice(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const q = new URL(req.url).searchParams;
  const klien = Number(q.get("versi") ?? 0);
  const unduh = q.get("unduh") === "1"; // firmware baru: denyut dan perintah lewat /api/poll

  let perintah: Perintah[] = [];
  let pollMs = POLL_NORMAL_MS;

  if (!unduh) {
    // Jalur lama (firmware 0.7.x dan 0.8.x): denyut dan perintah ikut di sini
    const id = bersihId(q.get("device_id") ?? "");
    if (id) {
      const angka = (kunci: string) => {
        const v = q.get(kunci);
        const n = v === null ? NaN : Number(v);
        return Number.isFinite(n) ? n : undefined;
      };
      const kiri = q.get("kiri");
      const bhs = q.get("bhs");
      try {
        const h = await prosesPoll(
          id,
          {
            fw: q.get("fw") ?? undefined,
            rssi: angka("rssi"),
            kiri: kiri === null ? undefined : kiri === "1",
            vk: angka("vk"),
            vi: angka("vi"),
        bhs: bhs === "SIBI" || bhs === "BISINDO" ? bhs : undefined,
        fk: SEMVER.test(q.get("fk") ?? "") ? (q.get("fk") as string) : undefined,
        uk: angka("uk"),
        sk: angka("sk"),
        rk: angka("rk"),
          },
          true
        );
        perintah = h.perintah;
        pollMs = h.cepat ? POLL_CEPAT_MS : POLL_NORMAL_MS;
      } catch {
        /* kegagalan di sini tidak boleh menggagalkan unduhan ruleset */
      }
    }
  }

  const tambahan = unduh ? {} : { poll_ms: pollMs, perintah };
  const doc = await adminDb.collection("ruleset").doc("current").get();
  if (!doc.exists) return NextResponse.json({ versi: 0, berubah: true, statis: [], ...tambahan });

  const d = doc.data()!;
  if (klien === d.versi) return NextResponse.json({ versi: d.versi, berubah: false, ...tambahan });
  return NextResponse.json({ versi: d.versi, berubah: true, statis: d.statis, ...tambahan });
}