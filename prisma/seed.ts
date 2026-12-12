import "dotenv/config";
import { PrismaClient, SemesterType, UserRole } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { hashPassword } from "better-auth/crypto";

type SeedUserInput = {
  name: string;
  email: string;
  role: UserRole;
  nimOrNidn: string;
  angkatan?: number;
  graduationYear?: number;
  githubUsername?: string;
  bio: string;
};

type SeedAcademicTermInput = {
  academicYear: string;
  semesterType: SemesterType;
  semesterNumber: number;
  startDate: Date;
  endDate: Date;
  label: string;
};

const DEFAULT_PASSWORD =
  process.env.SEED_DEFAULT_PASSWORD?.trim() || "pwgampang";

const SEED_USERS: SeedUserInput[] = [
  {
    name: "Admin Prodi Teknik Informatika",
    email: "admin@halloflegacy.ac.id",
    role: UserRole.ADMIN,
    nimOrNidn: "ADMIN-TI-001",
    bio: "Administrator utama platform Hall of Legacy Program Studi Teknik Informatika.",
  },
  {
    name: "Tim Kurator Lab Informatika",
    email: "moderator@halloflegacy.ac.id",
    role: UserRole.MODERATOR,
    nimOrNidn: "MOD-TI-001",
    angkatan: 2021,
    githubUsername: "kurator-hol",
    bio: "Moderator kurasi karya, validasi repositori, dan pemantauan apresiasi komunitas.",
  },
  {
    name: "Dr. Hendra Wijaya, M.Kom.",
    email: "dosen.ti@halloflegacy.ac.id",
    role: UserRole.LECTURER,
    nimOrNidn: "0415088501",
    githubUsername: "hendra-wijaya-ti",
    bio: "Dosen pembimbing bidang Arsitektur Sistem Terdistribusi dan Rekayasa Perangkat Lunak.",
  },
  {
    name: "Rina Kartika, S.T., M.Cs.",
    email: "dosen.ai@halloflegacy.ac.id",
    role: UserRole.LECTURER,
    nimOrNidn: "0422119002",
    githubUsername: "rina-kartika-lab",
    bio: "Dosen pembimbing bidang Kecerdasan Buatan, Computer Vision, dan Sains Data.",
  },
  {
    name: "Aulia Rahman",
    email: "mahasiswa1@halloflegacy.ac.id",
    role: UserRole.STUDENT,
    nimOrNidn: "2210511001",
    angkatan: 2022,
    githubUsername: "auliarahman-dev",
    bio: "Mahasiswa Teknik Informatika angkatan 2022 — fokus pada Full-Stack Web & Cloud Native.",
  },
  {
    name: "Nadia Putri Pratama",
    email: "mahasiswa2@halloflegacy.ac.id",
    role: UserRole.STUDENT,
    nimOrNidn: "2310511014",
    angkatan: 2023,
    githubUsername: "nadiaputri-ui",
    bio: "Mahasiswa Teknik Informatika angkatan 2023 — UI/UX Engineering & Frontend Architecture.",
  },
  {
    name: "Dimas Prasetyo",
    email: "alumni1@halloflegacy.ac.id",
    role: UserRole.STUDENT,
    nimOrNidn: "1910511008",
    angkatan: 2019,
    graduationYear: 2023,
    githubUsername: "dimasprasetyo",
    bio: "Alumni angkatan 2019 — kontributor proyek infrastruktur & open-source kampus.",
  },
];

const SEED_ACADEMIC_TERMS: SeedAcademicTermInput[] = [
  {
    academicYear: "2026/2027",
    semesterType: SemesterType.ODD,
    semesterNumber: 1,
    startDate: new Date("2026-08-01T00:00:00.000Z"),
    endDate: new Date("2027-01-31T23:59:59.999Z"),
    label: "Semester Ganjil 2026/2027",
  },
  {
    academicYear: "2026/2027",
    semesterType: SemesterType.EVEN,
    semesterNumber: 2,
    startDate: new Date("2027-02-01T00:00:00.000Z"),
    endDate: new Date("2027-07-31T23:59:59.999Z"),
    label: "Semester Genap 2026/2027",
  },
];

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL belum diatur di environment (.env).");
  }

  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  try {
    const hashedPassword = await hashPassword(DEFAULT_PASSWORD);
    const seededSummary: Array<{
      email: string;
      role: UserRole;
      nimOrNidn: string;
    }> = [];

    for (const seedUser of SEED_USERS) {
      const user = await prisma.$transaction(async (tx) => {
        const existingUser = await tx.user.findFirst({
          where: {
            OR: [{ email: seedUser.email }, { nimOrNidn: seedUser.nimOrNidn }],
          },
          select: { id: true },
        });

        const userData = {
          name: seedUser.name,
          email: seedUser.email,
          role: seedUser.role,
          nimOrNidn: seedUser.nimOrNidn,
          angkatan: seedUser.angkatan ?? null,
          graduationYear: seedUser.graduationYear ?? null,
          githubUsername: seedUser.githubUsername ?? null,
          bio: seedUser.bio,
          emailVerified: true,
        };

        const upsertedUser = existingUser
          ? await tx.user.update({
              where: { id: existingUser.id },
              data: userData,
            })
          : await tx.user.create({
              data: userData,
            });

        const existingAccount = await tx.account.findFirst({
          where: {
            userId: upsertedUser.id,
            providerId: "credential",
          },
          select: { id: true },
        });

        if (existingAccount) {
          await tx.account.update({
            where: { id: existingAccount.id },
            data: {
              accountId: upsertedUser.id,
              password: hashedPassword,
            },
          });
        } else {
          await tx.account.create({
            data: {
              userId: upsertedUser.id,
              accountId: upsertedUser.id,
              providerId: "credential",
              password: hashedPassword,
            },
          });
        }

        for (const term of SEED_ACADEMIC_TERMS) {
          await prisma.academicTerm.upsert({
            where: {
              academicYear_semesterType_semesterNumber: {
                academicYear: term.academicYear,
                semesterType: term.semesterType,
                semesterNumber: term.semesterNumber,
              },
            },
            create: term,
            update: {},
          });
        }

        console.log("Seed term akademik berhasil dijalankan:");
        console.table(
          SEED_ACADEMIC_TERMS.map(({ academicYear, semesterType, label }) => ({
            academicYear,
            semesterType,
            label,
          })),
        );

        return upsertedUser;
      });

      seededSummary.push({
        email: user.email,
        role: user.role,
        nimOrNidn: user.nimOrNidn ?? "-",
      });
    }

    console.log("Seed user berhasil dijalankan:");
    console.table(seededSummary);
    console.log(
      `Password default seluruh akun seed: ${DEFAULT_PASSWORD} (ubah via env SEED_DEFAULT_PASSWORD jika diperlukan)`,
    );
  } finally {
    await prisma.$disconnect();
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Gagal menjalankan seed user:", error);
  process.exit(1);
});
