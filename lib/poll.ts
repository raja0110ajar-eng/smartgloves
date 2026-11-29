import { adminDb } from "./firebaseAdmin";
import type { InfoHeartbeat } from "./status";
import { ambilPerintahTertunda, refPerangkat } from "./perintahServer";
import { perluBacaRuleset, perluCekPerintah, perluTulisDenyut } from "./pollBantu";

export type HasilPoll = {
  rsv: number; // versi ruleset terbaru menurut server
  cepat: boolean; // minta sarung tangan memeriksa lebih sering
  perintah: { id: string; aksi: string; param: string }[];
};

// Kondisi biasa: 1 pembacaan (dokumen perangkat) + 1 penulisan (denyut).
// `paksa` (tiap sekitar 6 pemeriksaan, dan saat boot) membaca ulang ruleset dan antrean perintah
// sebagai jaring pengaman kalau penghitung atau versi tercatat tidak sinkron.
export async function prosesPoll(id: string, info: InfoHeartbeat, paksa: boolean): Promise<HasilPoll> {
  const ref = refPerangkat(id);
  const d = (await ref.get()).data() ?? {};
  const sekarang = Date.now();
  const tulis: Record<string, unknown> = {};

  if (perluTulisDenyut(d, info, sekarang)) {
    tulis.terakhirMs = sekarang;
    if (info.fw) tulis.fw = info.fw.slice(0, 20);
    if (typeof info.rssi === "number") tulis.rssi = Math.round(info.rssi);
    if (typeof info.kiri === "boolean") tulis.kiri = info.kiri;
    if (typeof info.vk === "number") tulis.vk = Math.round(info.vk);
    if (typeof info.vi === "number") tulis.vi = Math.round(info.vi);
    if (info.bhs) tulis.bhs = info.bhs;
    if (info.fk) tulis.fk = info.fk;
    if (typeof info.uk === "number") tulis.uk = Math.round(info.uk);
    if (typeof info.sk === "number") tulis.sk = Math.round(info.sk);
    if (typeof info.rk === "number") tulis.rk = Math.round(info.rk);
  }

  let rsv = typeof d.rsv === "number" ? d.rsv : 0;
  if (perluBacaRuleset(d.rsv, paksa)) {
    const r = await adminDb.collection("ruleset").doc("current").get();
    rsv = r.exists ? Number(r.data()?.versi ?? 0) : 0;
    if (rsv !== d.rsv) tulis.rsv = rsv;
  }

  let perintah: HasilPoll["perintah"] = [];
  let masihAda = false;
  const teramati = Number(d.menunggu ?? 0) || 0;
  if (perluCekPerintah(teramati, paksa)) {
    const h = await ambilPerintahTertunda(id, teramati);
    perintah = h.perintah;
    masihAda = h.masihAda;
  }

  if (Object.keys(tulis).length > 0) await ref.set(tulis, { merge: true });

  return { rsv, cepat: perintah.length > 0 || masihAda || Number(d.sesiSampai ?? 0) > sekarang, perintah };
}