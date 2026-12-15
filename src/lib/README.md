# `src/lib` — peta struktur

Semua logic non-UI tinggal di sini, dikelompokkan per **domain**, lalu per
**concern** di dalamnya. Aturan yang dipakai di semua domain supaya mudah
dicari kolaborator:

| File / folder | Isi | Boleh di-import dari |
|---|---|---|
| `service.ts` | Query/mutation Prisma (`server-only`), titik masuk domain di server | Server Component, Route Handler |
| `client.ts` | Wrapper `fetch` ke API route + tipe DTO-nya | Client Component |
| `validation.ts` | Validasi & normalisasi input (+ `validation.test.ts` di sebelahnya) | Server & client |
| `server/<nama>.ts` | Helper server-only yang dipecah dari `service.ts` (activity log, sync tech-stack, resolve supervisor) | Server saja |
| `shared/<nama>.ts` | Konstanta, tipe, dan logic murni tanpa Prisma/`server-only` | Server & client |
| `<fitur>/mapper.ts` | Transform murni baris Prisma → DTO publik (+ test di sebelahnya) | Server & client |
| `<fitur>/server.ts` | Query server-only untuk fitur itu | Server saja |

Test (`*.test.ts`) selalu berdampingan dengan file yang dites.

## Domain

| Folder | Isi |
|---|---|
| `auth/` | Konfigurasi Better Auth (`config.ts`), sesi & guard role di server (`server.ts`), client (`client.ts`) |
| `database/` | Singleton Prisma client |
| `projects/` | Submission proyek mahasiswa: `service.ts`, `client.ts`, `validation.ts` di root; helper DB di `server/`; konstanta/logic murni (awards, lineage, tech-stack, options) di `shared/` |
| `public-projects/` | Sisi publik (gallery, detail, kreator) — `service.ts` di root, sisanya per fitur: `project/` (types, constants, mapper inti), `gallery/` (filter & sort), `media/` (video embed, open-graph), `ecosystem/`, `pilar-it/`, `tech-stack-atlas/` (masing-masing `mapper.ts` + `server.ts`) |
| `admin/` | Per entitas: `users/`, `academic-terms/`, `angkatas/`, `supervisors/` — masing-masing berisi `validation.ts` dan/atau `client.ts` |
| `angkatas/` | Client daftar angkatan publik (`/api/angkas`); bedakan dari `admin/angkatas/` yang memanggil `/api/admin/angkas` |
| `moderator/` | Review moderator: projects, metadata validation, nominations |
| `lecturer/` | Review dosen |
| `assessments/` | Penilaian asesor per proyek |
| `votes/` | Batch voting + anti-abuse (validation), service submit |
| `ranking/` | Leaderboard: hitung (`leaderboard.ts`) + snapshot (`service.ts`) |
| `nominations/` | Recompute nominasi sistem |
| `badges/` | Git badge mahasiswa: definisi/validasi (`git-badge.ts`), `service.ts`, `client.ts` |
| `notifications/` | Notifikasi mahasiswa |

Helper lintas-domain ada di root: `api-response.ts` (parse JSON response API
di client). File di root lib hanya untuk helper yang benar-benar dipakai
banyak domain.

## Import

Gunakan alias path, jangan relative antar-domain:

```ts
import { prisma } from "@/lib/database/prisma";
import { getPublicProjects } from "@/lib/public-projects/service";
import { TECH_STACK_CATEGORIES } from "@/lib/projects/shared/tech-stack";
```

Jangan membuat barrel `index.ts` yang mencampur `service.ts`/`server/*`
dengan `client.ts`: barrel seperti itu bisa menarik kode Prisma ke bundle
client. Import file-nya langsung.
