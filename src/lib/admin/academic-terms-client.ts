import type { SemesterType } from "@prisma/client";

export type AcademicTermDto = {
  id: string;
  academicYear: string;
  semesterType: SemesterType;
  semesterNumber: number;
  startDate: string;
  endDate: string;
  label: string;
  _count?: { projects: number };
};

export type AcademicTermPayload = {
  academicYear: string;
  semesterType: SemesterType;
  semesterNumber: number;
  startDate: string;
  endDate: string;
  label: string;
};

type AcademicTermsResponse = {
  academicTerms: AcademicTermDto[];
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
    throw new Error(data.message ?? "Permintaan term akademik gagal.");
  }
  return data;
}

export async function getAcademicTerms(): Promise<AcademicTermDto[]> {
  const data = await requestJson<AcademicTermsResponse>(
    "/api/admin/academic-terms",
    { cache: "no-store" },
  );
  return data.academicTerms;
}

export async function createAcademicTerm(
  payload: AcademicTermPayload,
): Promise<AcademicTermDto> {
  const data = await requestJson<{ academicTerm: AcademicTermDto }>(
    "/api/admin/academic-terms",
    {
      method: "POST",
      body: JSON.stringify(payload),
    },
  );
  return data.academicTerm;
}

export async function updateAcademicTerm(
  id: string,
  payload: AcademicTermPayload,
): Promise<AcademicTermDto> {
  const data = await requestJson<{ academicTerm: AcademicTermDto }>(
    `/api/admin/academic-terms/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
  );
  return data.academicTerm;
}

export async function deleteAcademicTerm(id: string): Promise<void> {
  await requestJson<{ deletedId: string }>(
    `/api/admin/academic-terms/${encodeURIComponent(id)}`,
    { method: "DELETE" },
  );
}
