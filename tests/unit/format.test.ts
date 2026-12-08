import { describe, expect, it } from "vitest";
import { formatEur, formatKm } from "@/lib/format";

// Numbers and units are joined with non-breaking spaces so "23 800 €" never wraps; compare with plain spaces.
const plain = (s: string) => s.replace(/[  ]/g, " ");

describe("formatEur", () => {
  it("uses a dot for thousands in Romanian", () => expect(plain(formatEur(23800, "ro"))).toBe("23.800 €"));
  it("uses a space for thousands in Russian", () => expect(plain(formatEur(23800, "ru"))).toBe("23 800 €"));
  it("never breaks between number and unit", () => expect(formatEur(23800, "ro")).not.toMatch(/ /));
});

describe("formatKm", () => {
  it("formats Romanian mileage", () => expect(plain(formatKm(150000, "ro"))).toBe("150.000 km"));
  it("formats Russian mileage", () => expect(plain(formatKm(150000, "ru"))).toBe("150 000 км"));
});
