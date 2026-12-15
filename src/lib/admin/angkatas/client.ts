async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: {
      ...(init?.body ? { "Content-Type": "application/json" } : {}),
      ...init?.headers,
    },
  });
  const data = (await response.json()) as T & { message?: string };
  if (!response.ok) {
    throw new Error(data.message ?? "Permintaan angkatan gagal.");
  }
  return data;
}

export async function getAdminAngkatas(): Promise<number[]> {
  const data = await requestJson<{ angkatas: number[] }>(
    "/api/admin/angkas",
    { cache: "no-store" },
  );
  return data.angkatas;
}

export async function createAngkatan(id: number): Promise<number> {
  const data = await requestJson<{ angkatan: number }>("/api/admin/angkas", {
    method: "POST",
    body: JSON.stringify({ id }),
  });
  return data.angkatan;
}

export async function deleteAngkatan(id: number): Promise<void> {
  await requestJson<{ deletedId: number }>(
    `/api/admin/angkas/${encodeURIComponent(String(id))}`,
    { method: "DELETE" },
  );
}
