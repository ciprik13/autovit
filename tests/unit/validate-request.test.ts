import { describe, expect, it } from "vitest";
import { normalizePhone, validateRequest, type RequestInput } from "@/lib/validate-request";

const valid: RequestInput = {
  name: "Ion Popescu",
  phone: "+373 68 519 822",
  car: "Toyota RAV4 2021",
  budget: "20 000 €",
  country: "usa",
  message: "",
  website: "",
};

describe("normalizePhone", () => {
  it("removes spaces, dashes and brackets", () => {
    expect(normalizePhone(" +373 (68) 519-822 ")).toBe("+37368519822");
  });
});

describe("validateRequest", () => {
  it("accepts a valid request and trims values", () => {
    const r = validateRequest({ ...valid, name: "  Ion  " });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.name).toBe("Ion");
  });
  it("accepts a local number starting with 0", () => {
    expect(validateRequest({ ...valid, phone: "068519822" }).ok).toBe(true);
  });
  it("requires name, phone, car and budget", () => {
    const r = validateRequest({ ...valid, name: "", phone: "", car: " ", budget: "" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors).toEqual({ name: "required", phone: "required", car: "required", budget: "required" });
  });
  it("rejects a too short name", () => {
    const r = validateRequest({ ...valid, name: "I" });
    expect(!r.ok && r.errors.name).toBe("tooShort");
  });
  it("rejects letters in the phone", () => {
    const r = validateRequest({ ...valid, phone: "068 ABC 822" });
    expect(!r.ok && r.errors.phone).toBe("invalidPhone");
  });
  it("rejects a too short phone", () => {
    const r = validateRequest({ ...valid, phone: "12345" });
    expect(!r.ok && r.errors.phone).toBe("invalidPhone");
  });
  it("allows an empty country but rejects an unknown one", () => {
    expect(validateRequest({ ...valid, country: "" }).ok).toBe(true);
    const r = validateRequest({ ...valid, country: "japan" });
    expect(!r.ok && r.errors.country).toBe("invalidCountry");
  });
  it("rejects a message over 1000 characters", () => {
    const r = validateRequest({ ...valid, message: "a".repeat(1001) });
    expect(!r.ok && r.errors.message).toBe("tooLong");
  });
  it("flags spam when the honeypot is filled", () => {
    const r = validateRequest({ ...valid, website: "http://spam" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.spam).toBe(true);
  });
});
