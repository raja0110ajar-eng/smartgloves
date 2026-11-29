import { NextResponse } from "next/server";
import { cekDevice } from "@/lib/deviceAuth";
import { bersihId } from "@/lib/perintahServer";
import { prosesPoll } from "@/lib/poll";
import { SEMVER } from "@/lib/firmwareAturan";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!cekDevice(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const q = new URL(req.url).searchParams;
  const id = bersihId(q.get("device_id") ?? "");
  if (!id) return NextResponse.json({ error: "device_id wajib." }, { status: 400 });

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
      q.get("cek") === "1"
    );
    return NextResponse.json(
      { rsv: h.rsv, cepat: h.cepat, perintah: h.perintah },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (e) {
    console.error("[POLL]", e instanceof Error ? e.message.slice(0, 200) : e);
    return NextResponse.json({ error: "Layanan sedang sibuk." }, { status: 503 });
  }
}