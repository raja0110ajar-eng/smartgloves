import { describe, expect, it } from "vitest";
import { BATAS_ONLINE_DETIK, kondisiPerangkat, teksDurasi, kualitasSinyal, teksLama, uraikanSehat } from "../lib/statusBantu";

describe("kondisiPerangkat", () => {
  it("belum pernah terhubung", () => {
    expect(kondisiPerangkat(null)).toBe("belum");
  });
  it("online di dalam batas", () => {
    expect(kondisiPerangkat(0)).toBe("online");
    expect(kondisiPerangkat(BATAS_ONLINE_DETIK)).toBe("online");
  });
  it("putus setelah melewati batas", () => {
    expect(kondisiPerangkat(BATAS_ONLINE_DETIK + 1)).toBe("putus");
  });
});

describe("teksDurasi", () => {
  it("satuan yang sesuai", () => {
    expect(teksDurasi(5)).toBe("baru saja");
    expect(teksDurasi(30)).toBe("30 detik lalu");
    expect(teksDurasi(120)).toBe("2 menit lalu");
    expect(teksDurasi(7200)).toBe("2 jam lalu");
    expect(teksDurasi(172800)).toBe("2 hari lalu");
  });
  it("tidak negatif", () => {
    expect(teksDurasi(-20)).toBe("baru saja");
  });
});
describe("uraikanSehat", () => {
  it("semua normal", () => {
    expect(uraikanSehat(0b01111111).semuaOk).toBe(true);
  });
  it("menyebut jari yang bermasalah dan MPU", () => {
    const h = uraikanSehat(0b00011101); // telunjuk (bit 1) dan MPU (bit 5) bermasalah
    expect(h.jariBermasalah).toEqual(["telunjuk"]);
    expect(h.mpuOk).toBe(false);
    expect(h.semuaOk).toBe(false);
  });
  it("membaca bit kalibrasi dan simulasi", () => {
    const h = uraikanSehat(0b11111111);
    expect(h.sudahKalibrasi).toBe(true);
    expect(h.simulasi).toBe(true);
  });
});

describe("kualitasSinyal dan teksLama", () => {
  it("kualitas sinyal", () => {
    expect(kualitasSinyal(-50)).toBe("sangat baik");
    expect(kualitasSinyal(-65)).toBe("baik");
    expect(kualitasSinyal(-75)).toBe("cukup");
    expect(kualitasSinyal(-90)).toBe("lemah");
    expect(kualitasSinyal(null)).toBe("-");
  });
  it("lama menyala", () => {
    expect(teksLama(30)).toBe("30 dtk");
    expect(teksLama(150)).toBe("2 mnt");
    expect(teksLama(3700)).toBe("1 jam 1 mnt");
    expect(teksLama(90000)).toBe("1 hari 1 jam");
  });
});