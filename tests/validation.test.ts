import { expect, test } from "bun:test";
import { validatePrice, validateProductName } from "../src/validation";

test("nama biasa diterima", () => expect(validateProductName("Mouse" )).toBe("Mouse"));
test("nama dengan spasi luar dinormalisasi", () => expect(validateProductName("  Keyboard  ")).toBe("Keyboard"));
test("nama kosong ditolak", () => expect(validateProductName("  ")).toBeNull());
test("nama di atas 60 karakter ditolak", () => expect(validateProductName("A".repeat(61))).toBeNull());
test("harga 75000 diterima", () => expect(validatePrice(75000)).toBe(75000));
test("harga negatif ditolak", () => expect(validatePrice(-1)).toBeNull());
test("harga pecahan ditolak", () => expect(validatePrice(2.5)).toBeNull());
test("harga nol ditolak", () => expect(validatePrice(0)).toBeNull());
test("harga NaN ditolak", () => expect(validatePrice(Number.NaN)).toBeNull());
test("harga lebih dari satu miliar ditolak", () => expect(validatePrice(1_000_000_001)).toBeNull());
