import { describe, expect, it } from "vitest";
import { contentMatchesType } from "@/lib/utils/file-validation";

const bytes = (s: string) => new Uint8Array([...s].map((c) => c.charCodeAt(0)));

describe("contentMatchesType (US-12, НФТ-14)", () => {
  it("accepts real signatures", () => {
    expect(contentMatchesType(bytes("%PDF-1.7 ..."), "pdf")).toBe(true);
    expect(contentMatchesType(bytes("\0\0\0\x18ftypmp42xxxx"), "video")).toBe(true);
    expect(contentMatchesType(new Uint8Array([0x50, 0x4b, 0x03, 0x04, 1]), "presentation")).toBe(true);
  });
  it("rejects an executable renamed to .pdf", () => {
    expect(contentMatchesType(bytes("MZ\x90\0\x03"), "pdf")).toBe(false);
    expect(contentMatchesType(bytes("MZ\x90\0\x03\0\0\0\0\0\0\0\0"), "video")).toBe(false);
  });
});
