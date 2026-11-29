// Perangkat dianggap online kalau terlihat dalam batas ini
export const BATAS_ONLINE_DETIK = 45; // denyut tiap 15 detik: tiga denyut berturut-turut hilang = putus

export type KondisiPerangkat = "belum" | "online" | "putus";

export function kondisiPerangkat(detikLalu: number | null): KondisiPerangkat {
  if (detikLalu === null) return "belum";
  return detikLalu <= BATAS_ONLINE_DETIK ? "online" : "putus";
}

export function teksDurasi(detik: number): string {
  const s = Math.max(0, Math.round(detik));
  if (s < 10) return "baru saja";
  if (s < 60) return `${s} detik lalu`;
  const m = Math.round(s / 60);
  if (m < 60) return `${m} menit lalu`;
  const j = Math.round(m / 60);
  if (j < 24) return `${j} jam lalu`;
  return `${Math.round(j / 24)} hari lalu`;
}
// Kesehatan tangan kiri: bit 0-4 = jari (1 = normal), bit 5 = MPU6050 terbaca,
// bit 6 = sudah dikalibrasi, bit 7 = mode simulasi
const NAMA_JARI_SEHAT = ["ibu jari", "telunjuk", "jari tengah", "jari manis", "kelingking"];

export function uraikanSehat(sk: number) {
  const jariBermasalah = NAMA_JARI_SEHAT.filter((_, i) => !(sk & (1 << i)));
  const mpuOk = (sk & 32) !== 0;
  return {
    jariBermasalah,
    mpuOk,
    sudahKalibrasi: (sk & 64) !== 0,
    simulasi: (sk & 128) !== 0,
    semuaOk: jariBermasalah.length === 0 && mpuOk,
  };
}

export function kualitasSinyal(dBm: number | null): string {
  if (dBm === null) return "-";
  if (dBm >= -60) return "sangat baik";
  if (dBm >= -70) return "baik";
  if (dBm >= -80) return "cukup";
  return "lemah";
}

export function teksLama(detik: number): string {
  const s = Math.max(0, Math.round(detik));
  if (s < 60) return `${s} dtk`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m} mnt`;
  const j = Math.floor(m / 60);
  if (j < 24) return `${j} jam ${m % 60} mnt`;
  return `${Math.floor(j / 24)} hari ${j % 24} jam`;
}