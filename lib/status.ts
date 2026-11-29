import { adminDb } from "./firebaseAdmin";
import { batasEventHarian } from "./deviceAuth";
import { hariIni } from "./tanya";
import { kondisiPerangkat } from "./statusBantu";
import { normBahasa, type Bahasa } from "./bahasa";
import { persenBaterai } from "./baterai";

export type InfoHeartbeat = {
  fw?: string;
  rssi?: number;
  kiri?: boolean; // tangan kiri (slave) terhubung ke master
  vk?: number; // tegangan baterai kanan (mV)
  vi?: number; // tegangan baterai kiri (mV)
  bhs?: Bahasa; // bahasa aktif di sarung tangan
  fk?: string; // versi firmware tangan kiri
  uk?: number; // lama menyala tangan kiri (detik)
  sk?: number; // bitmask kesehatan tangan kiri
  rk?: number; // kekuatan sinyal tautan kiri ke kanan (dBm)
};

// Status ringkas untuk halaman publik. Tidak memuat data sensitif.
export async function ambilStatusPublik() {
  const [pSnap, bDoc] = await Promise.all([
    adminDb.collection("perangkat").orderBy("terakhirMs", "desc").limit(1).get(),
    adminDb.collection("event_batas").doc(hariIni()).get(),
  ]);
  const d = pSnap.docs[0]?.data();
  const terakhirMs = Number(d?.terakhirMs ?? 0);
  const detikLalu = terakhirMs ? Math.max(0, Math.round((Date.now() - terakhirMs) / 1000)) : null;
  return {
    kondisi: kondisiPerangkat(detikLalu),
    detikLalu,
    batasTercapai: Number(bDoc.data()?.n ?? 0) >= batasEventHarian(),
    kiri: typeof d?.kiri === "boolean" ? d.kiri : null,
    bahasa: d?.bhs ? normBahasa(d.bhs) : null,
    baterai: { kanan: persenBaterai(d?.vk), kiri: persenBaterai(d?.vi) },
  };
}