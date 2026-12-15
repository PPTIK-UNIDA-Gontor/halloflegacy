export type SupervisorDto = {
  id: string;
  name: string;
  nidn: string | null;
  email: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: { projectSupervisors: number };
};

export type SupervisorPayload = {
  name: string;
  nidn: string;
  email: string;
  isActive: boolean;
};

type SupervisorsResponse = {
  supervisors: SupervisorDto[];
  message?: string;
};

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
    throw new Error(data.message ?? "Permintaan supervisor gagal.");
  }
  return data;
}

export async function getSupervisors(): Promise<SupervisorDto[]> {
  const data = await requestJson<SupervisorsResponse>(
    "/api/admin/supervisors",
    { cache: "no-store" },
  );
  return data.supervisors;
}

export async function createSupervisor(
  payload: SupervisorPayload,
): Promise<SupervisorDto> {
  const data = await requestJson<{ supervisor: SupervisorDto }>(
    "/api/admin/supervisors",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
  return data.supervisor;
}

export async function updateSupervisor(
  id: string,
  payload: SupervisorPayload,
): Promise<SupervisorDto> {
  const data = await requestJson<{ supervisor: SupervisorDto }>(
    `/api/admin/supervisors/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
  return data.supervisor;
}

export async function deleteSupervisor(id: string): Promise<void> {
  await requestJson<{ deletedId: string }>(
    `/api/admin/supervisors/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
}
