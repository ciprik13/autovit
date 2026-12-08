import { describe, expect, it } from "vitest";
import { composeRequest, validateRequest, type RequestInput } from "@/lib/validate-request";

const valid: RequestInput = { name: "Ion Popescu", car: "Toyota RAV4 2021", budget: "20 000 €", country: "usa", message: "" };

describe("validateRequest", () => {
  it("accepts a valid request and trims values", () => {
    const r = validateRequest({ ...valid, name: "  Ion  " });
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.name).toBe("Ion");
  });
  it("requires name, car and budget", () => {
    const r = validateRequest({ ...valid, name: "", car: " ", budget: "" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors).toEqual({ name: "required", car: "required", budget: "required" });
  });
  it("rejects a too short name", () => {
    const r = validateRequest({ ...valid, name: "I" });
    expect(!r.ok && r.errors.name).toBe("tooShort");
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
});

describe("composeRequest", () => {
  const labels = { intro: "Bună ziua! Cerere de pe site-ul Auto VIT:", name: "Nume", car: "Mașina", budget: "Buget", country: "Țara", message: "Mesaj" };
  const countries = { usa: "SUA", europe: "Europa", korea: "Coreea de Sud", china: "China", any: "Oricare" };
  it("writes one line per filled field, in a fixed order", () => {
    expect(composeRequest({ ...valid, message: "Culoare neagră" }, labels, countries)).toBe(
      "Bună ziua! Cerere de pe site-ul Auto VIT:\nNume: Ion Popescu\nMașina: Toyota RAV4 2021\nBuget: 20 000 €\nȚara: SUA\nMesaj: Culoare neagră",
    );
  });
  it("leaves out empty optional fields", () => {
    expect(composeRequest({ ...valid, country: "" }, labels, countries)).toBe(
      "Bună ziua! Cerere de pe site-ul Auto VIT:\nNume: Ion Popescu\nMașina: Toyota RAV4 2021\nBuget: 20 000 €",
    );
  });
});
