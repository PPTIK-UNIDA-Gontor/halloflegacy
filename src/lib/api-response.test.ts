import { describe, expect, it } from "bun:test";
import { parseApiResponse } from "./api-response";

describe("parseApiResponse", () => {
  it("reports the HTTP status when the server returns an empty error", async () => {
    const response = new Response(null, { status: 500 });

    await expect(
      parseApiResponse(response, "Gagal memuat data"),
    ).rejects.toThrow("Gagal memuat data (HTTP 500).");
  });

  it("preserves JSON error messages from the API", async () => {
    const response = Response.json(
      { message: "Panel ini khusus dosen." },
      { status: 403 },
    );

    await expect(
      parseApiResponse(response, "Gagal memuat data"),
    ).rejects.toThrow("Panel ini khusus dosen.");
  });
});
