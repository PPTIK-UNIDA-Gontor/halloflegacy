import { describe, expect, it } from "bun:test";
import { validateSupervisor } from "@/lib/admin/supervisors/validation";

const validSupervisor = {
  name: "Dr. Hendra Wijaya, M.Kom.",
  nidn: "0415088501",
  email: "dosen@unida.gontor.ac.id",
  isActive: true,
};

describe("validateSupervisor", () => {
  it("accepts a valid supervisor and normalizes whitespace and email casing", () => {
    const result = validateSupervisor({
      ...validSupervisor,
      name: "  Dr.  Hendra Wijaya, M.Kom. ",
      email: "  DOSEN@Example.com ",
    });

    expect(result).toEqual({
      ok: true,
      data: {
        name: "Dr. Hendra Wijaya, M.Kom.",
        nidn: "0415088501",
        email: "dosen@example.com",
        isActive: true,
      },
    });
  });

  it("defaults isActive to true and omits empty optional fields", () => {
    const result = validateSupervisor({
      name: "Dr. Dosen",
      nidn: "",
      email: "",
    });

    expect(result).toEqual({
      ok: true,
      data: { name: "Dr. Dosen", isActive: true },
    });
  });

  it("rejects names outside 2-160 characters", () => {
    expect(
      validateSupervisor({ ...validSupervisor, name: "A" }),
    ).toMatchObject({ ok: false });

    expect(
      validateSupervisor({ ...validSupervisor, name: "D".repeat(161) }),
    ).toEqual({
      ok: false,
      message: "Nama dosen pembimbing harus terdiri dari 2-160 karakter.",
    });
  });

  it("rejects invalid NIDN, email, and isActive values", () => {
    expect(
      validateSupervisor({ ...validSupervisor, nidn: "0415 0885" }),
    ).toMatchObject({ ok: false });

    expect(
      validateSupervisor({ ...validSupervisor, email: "bukan-email" }),
    ).toEqual({ ok: false, message: "Email dosen pembimbing tidak valid." });

    expect(
      validateSupervisor({ ...validSupervisor, isActive: "ya" }),
    ).toMatchObject({ ok: false });
  });
});
