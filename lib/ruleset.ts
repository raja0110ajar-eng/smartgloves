import { FieldValue } from "firebase-admin/firestore";
import { adminDb } from "./firebaseAdmin";
import { normKondisi, type StaticRule } from "./pose";
import { normBahasa } from "./bahasa";
import { TTL_SESI_MS } from "./perintah";

export async function ambilRuleAktif(): Promise<StaticRule[]> {
  const snap = await adminDb.collection("signs").where("aktif", "==", true).get();
  return snap.docs.flatMap((d) => {
    const x = d.data();
    const kondisi = normKondisi(x.kondisi);
    if (kondisi.length === 0) return [];
    return [
      {
        sign_id: d.id,
        teks: String(x.teks_output),
        bahasa: normBahasa(x.bahasa),
        durasi_tahan_ms: Number(x.durasi_tahan_ms ?? 400),
        kondisi,
        audio_url: (x.audio_url as string | undefined) ?? null,
      },
    ];
  });
}

// Tandai versi baru di dokumen tiap perangkat dan nyalakan mode cepat, supaya perangkat mengambilnya
// dalam hitungan detik. Kalau gagal, perangkat tetap menemukannya lewat pemeriksaan paksa berkala.
async function beriTahuPerangkat(versi: number) {
  try {
    const snap = await adminDb.collection("perangkat").limit(20).get();
    const batch = adminDb.batch();
    const sampai = Date.now() + TTL_SESI_MS;
    let n = 0;
    for (const d of snap.docs) {
      if (d.id === "simulator") continue;
      batch.set(d.ref, { rsv: versi, sesiSampai: sampai }, { merge: true });
      n++;
    }
    if (n > 0) await batch.commit();
  } catch {
    /* abaikan */
  }
}

export async function bangunUlangRuleset() {
  const statis = await ambilRuleAktif();
  const ref = adminDb.collection("ruleset").doc("current");
  const lama = await ref.get();
  const versi = (lama.exists ? Number(lama.data()?.versi ?? 0) : 0) + 1;
  await ref.set({ versi, statis, diubah: FieldValue.serverTimestamp() });
  await beriTahuPerangkat(versi);
  return versi;
}