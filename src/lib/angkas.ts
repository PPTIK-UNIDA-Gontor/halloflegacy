export type AngkatanOptionsResponse = {
  angkatas: number[];
};

export async function getAvailableAngkatas(): Promise<number[]> {
  const response = await fetch("/api/angkas", { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Gagal memuat daftar angkatan.");
  }
  const data = (await response.json()) as AngkatanOptionsResponse;
  return Array.isArray(data.angkatas) ? data.angkatas : [];
}
