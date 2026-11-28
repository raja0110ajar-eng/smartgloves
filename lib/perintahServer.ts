import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "./firebaseAdmin";
import { kurangiMenunggu } from "./pollBantu";

export const bersihId = (s: string) => s.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 50);

export const refPerangkat = (deviceId: string) => adminDb.collection("perangkat").doc(deviceId);

// Perintah disimpan di sub-koleksi tiap perangkat, jadi tidak butuh indeks gabungan
export const koleksiPerintah = (deviceId: string) => refPerangkat(deviceId).collection("perintah");

export async function sesiSampaiMs(deviceId: string): Promise<number> {
  const d = await refPerangkat(deviceId).get();
  return Number(d.data()?.sesiSampai ?? 0);
}

const BATAS_AMBIL = 5;

// Mengambil perintah yang menunggu (maksimal 5), menandainya "dikirim", dan menyesuaikan penghitung `menunggu`.
// `teramati` = nilai penghitung yang terbaca di awal pemeriksaan (admin yang menambah perintah di sela-sela
// tetap terhitung karena penghitung dikurangi dengan increment, bukan ditimpa).
export async function ambilPerintahTertunda(deviceId: string, teramati = 0) {
  const snap = await koleksiPerintah(deviceId)
    .where("status", "==", "menunggu")
    .limit(BATAS_AMBIL)
    .get();
  const daftar = snap.docs
    .map((d) => ({
      id: d.id,
      aksi: String(d.data().aksi ?? ""),
      param: String(d.data().param ?? ""),
      dibuat: d.data().dibuat?.toMillis?.() ?? 0,
    }))
    .sort((a, b) => a.dibuat - b.dibuat);

  if (daftar.length > 0 || teramati !== 0) {
    const batch = adminDb.batch();
    for (const p of daftar) {
      batch.update(koleksiPerintah(deviceId).doc(p.id), {
        status: "dikirim",
        diambil: FieldValue.serverTimestamp(),
      });
    }
    const kurang = kurangiMenunggu(teramati, daftar.length, BATAS_AMBIL);
    if (kurang !== 0) {
      batch.set(refPerangkat(deviceId), { menunggu: FieldValue.increment(-kurang) }, { merge: true });
    }
    await batch.commit();
  }
  return {
    perintah: daftar.map(({ id, aksi, param }) => ({ id, aksi, param })),
    masihAda: daftar.length >= BATAS_AMBIL,
  };
}