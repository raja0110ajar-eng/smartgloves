import { describe, expect, it } from "vitest";
import {
  JEDA_TULIS_DENYUT_MS,
  kurangiMenunggu,
  perluBacaRuleset,
  perluCekPerintah,
  perluTulisDenyut,
} from "../lib/pollBantu";

describe("perluTulisDenyut", () => {
  const dok = { terakhirMs: 100_000, kiri: true, bhs: "SIBI", fw: "0.9.0" };
  const sama = { kiri: true, bhs: "SIBI", fw: "0.9.0" };
  it("tidak menulis kalau baru saja ditulis dan tidak ada perubahan", () => {
    expect(perluTulisDenyut(dok, sama, 100_000 + JEDA_TULIS_DENYUT_MS - 1)).toBe(false);
  });
  it("menulis setelah jeda", () => {
    expect(perluTulisDenyut(dok, sama, 100_000 + JEDA_TULIS_DENYUT_MS)).toBe(true);
  });
  it("menulis segera kalau tangan kiri, bahasa, atau firmware berubah", () => {
    const t = 100_001;
    expect(perluTulisDenyut(dok, { ...sama, kiri: false }, t)).toBe(true);
    expect(perluTulisDenyut(dok, { ...sama, bhs: "BISINDO" }, t)).toBe(true);
    expect(perluTulisDenyut(dok, { ...sama, fw: "0.9.1" }, t)).toBe(true);
  });
  it("perangkat baru selalu ditulis", () => {
    expect(perluTulisDenyut({}, {}, 5_000_000)).toBe(true);
  });
});

describe("perluCekPerintah dan perluBacaRuleset", () => {
  it("perintah: hanya kalau ada yang menunggu atau paksa", () => {
    expect(perluCekPerintah(0, false)).toBe(false);
    expect(perluCekPerintah(undefined, false)).toBe(false);
    expect(perluCekPerintah(2, false)).toBe(true);
    expect(perluCekPerintah(0, true)).toBe(true);
  });
  it("ruleset: hanya kalau versi belum tercatat atau paksa", () => {
    expect(perluBacaRuleset(7, false)).toBe(false);
    expect(perluBacaRuleset(undefined, false)).toBe(true);
    expect(perluBacaRuleset(7, true)).toBe(true);
  });
});

describe("kurangiMenunggu", () => {
  it("antrean terkuras: koreksi penuh ke nol", () => {
    expect(kurangiMenunggu(3, 1, 5)).toBe(3);
    expect(kurangiMenunggu(-2, 0, 5)).toBe(-2);
  });
  it("kena batas: kurangi sebanyak yang diambil", () => {
    expect(kurangiMenunggu(8, 5, 5)).toBe(5);
  });
});
describe("perluTulisDenyut: kesehatan tangan kiri", () => {
  it("menulis segera kalau bitmask kesehatan berubah", () => {
    const dok = { terakhirMs: 100_000, kiri: true, bhs: "SIBI", fw: "0.10.0", sk: 255 };
    expect(perluTulisDenyut(dok, { sk: 255 }, 100_001)).toBe(false);
    expect(perluTulisDenyut(dok, { sk: 251 }, 100_001)).toBe(true);
  });
});