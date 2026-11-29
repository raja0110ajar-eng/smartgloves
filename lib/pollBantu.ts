// Logika murni untuk pemeriksaan berkala sarung tangan ke server (mudah diuji).
export const JEDA_TULIS_DENYUT_MS = 10_000;

type Dok = { kiri?: unknown; bhs?: unknown; fw?: unknown; sk?: unknown; terakhirMs?: unknown };
type Lapor = { kiri?: boolean; bhs?: string; fw?: string; sk?: number };

// Denyut ditulis kalau sudah cukup lama, atau kalau keadaan penting berubah (supaya web langsung ikut)
export function perluTulisDenyut(d: Dok, lapor: Lapor, sekarang: number): boolean {
  if (sekarang - Number(d.terakhirMs ?? 0) >= JEDA_TULIS_DENYUT_MS) return true;
  if (typeof lapor.kiri === "boolean" && lapor.kiri !== d.kiri) return true;
  if (lapor.bhs && lapor.bhs !== d.bhs) return true;
  if (lapor.fw && lapor.fw.slice(0, 20) !== d.fw) return true;
  if (typeof lapor.sk === "number" && lapor.sk !== d.sk) return true; // kesehatan sensor kiri berubah
  return false;
}

// Antrean perintah hanya ditanyakan kalau penghitung > 0, atau saat pemeriksaan paksa (jaring pengaman)
export function perluCekPerintah(menunggu: unknown, paksa: boolean): boolean {
  return paksa || (Number(menunggu) || 0) > 0;
}

// Dokumen ruleset hanya dibaca kalau versinya belum tercatat di dokumen perangkat, atau saat paksa
export function perluBacaRuleset(rsv: unknown, paksa: boolean): boolean {
  return paksa || typeof rsv !== "number";
}

// Berapa yang dikurangkan dari penghitung setelah mengambil `diambil` perintah (batas `batas`).
// Kalau antrean terkuras, penghitung dikoreksi ke nol; kalau belum, dikurangi sebanyak yang diambil.
export function kurangiMenunggu(teramati: number, diambil: number, batas: number): number {
  return diambil < batas ? teramati : diambil;
}