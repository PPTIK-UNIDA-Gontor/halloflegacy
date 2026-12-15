import { describe, expect, it } from "bun:test";
import {
  parseAngkatanId,
  validateAngkatanPayload,
} from "@/lib/admin/angkatas/validation";

describe("validateAngkatanPayload", () => {
  it("accepts a valid angkatan year", () => {
    expect(validateAngkatanPayload({ id: 2024 })).toEqual({
      ok: true,
      data: { id: 2024 },
    });
  });

  it("accepts a numeric string year", () => {
    expect(validateAngkatanPayload({ id: " 2023 " })).toEqual({
      ok: true,
      data: { id: 2023 },
    });
  });

  it("rejects missing or invalid years", () => {
    expect(validateAngkatanPayload({})).toMatchObject({ ok: false });
    expect(validateAngkatanPayload({ id: 1989 })).toMatchObject({
      ok: false,
    });
    expect(validateAngkatanPayload({ id: 2101 })).toMatchObject({
      ok: false,
    });
    expect(validateAngkatanPayload({ id: 2024.5 })).toMatchObject({
      ok: false,
    });
    expect(validateAngkatanPayload({ id: "2024-2025" })).toMatchObject({
      ok: false,
    });
  });
});

describe("parseAngkatanId", () => {
  it("parses route params", () => {
    expect(parseAngkatanId("2022")).toBe(2022);
    expect(parseAngkatanId("abc")).toBeNull();
    expect(parseAngkatanId(undefined)).toBeNull();
  });
});
