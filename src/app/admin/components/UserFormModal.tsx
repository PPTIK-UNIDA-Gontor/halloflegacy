"use client";

import { useEffect, useState, type FormEvent } from "react";
import { UserRole } from "@prisma/client";
import { ArrowRight, Eye, EyeOff, X } from "lucide-react";
import type { AdminUserDto } from "@/lib/admin/users/validation";
import { getAvailableAngkatas } from "@/lib/angkatas/client";
import { useFeedback } from "@/components/feedback/FeedbackProvider";

type UserFormModalProps = {
  mode: "create" | "edit";
  user: AdminUserDto | null;
  currentUserId: string;
  onClose: () => void;
  onSaved: (message: string) => void;
};

const ROLE_OPTIONS: Array<{ value: UserRole; label: string }> = [
  { value: UserRole.STUDENT, label: "STUDENT — Mahasiswa / Alumni" },
  { value: UserRole.LECTURER, label: "LECTURER — Dosen Pembimbing" },
  { value: UserRole.MODERATOR, label: "MODERATOR — Koreksi Metadata" },
  { value: UserRole.ADMIN, label: "ADMIN — Administrator Prodi" },
];

export default function UserFormModal({
  mode,
  user,
  currentUserId,
  onClose,
  onSaved,
}: UserFormModalProps) {
  const { toast } = useFeedback();
  const isEdit = mode === "edit" && user !== null;
  const [name, setName] = useState(isEdit ? user.name : "");
  const [email, setEmail] = useState(isEdit ? user.email : "");
  const [role, setRole] = useState<UserRole>(
    isEdit ? user.role : UserRole.LECTURER,
  );
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [nimOrNidn, setNimOrNidn] = useState(
    isEdit ? (user.nimOrNidn ?? "") : "",
  );
  const [angkatan, setAngkatan] = useState(
    isEdit && user.angkatan ? String(user.angkatan) : "",
  );
  const [angkatanOptions, setAngkatanOptions] = useState<number[]>([]);
  const [graduationYear, setGraduationYear] = useState(
    isEdit && user.graduationYear ? String(user.graduationYear) : "",
  );
  const [githubUsername, setGithubUsername] = useState(
    isEdit ? (user.githubUsername ?? "") : "",
  );
  const [bio, setBio] = useState(isEdit ? (user.bio ?? "") : "");
  const [emailVerified, setEmailVerified] = useState(
    isEdit ? user.emailVerified : true,
  );
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getAvailableAngkatas()
      .then((availableAngkatas) => {
        if (!cancelled) {
          setAngkatanOptions(availableAngkatas);
        }
      })
      .catch(() => {
        // Daftar angkatan dibaca dari /api/angkas; kesalahan dimuat di server saat simpan.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !submitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [submitting, onClose]);

  const isEditingSelf = mode === "edit" && user?.id === currentUserId;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (name.trim().length < 2) {
      setErrorMessage("Nama lengkap minimal 2 karakter.");
      return;
    }
    if (!email.trim()) {
      setErrorMessage("Email wajib diisi.");
      return;
    }
    if (!angkatan) {
      setErrorMessage("Angkatan wajib dipilih.");
      return;
    }
    if (mode === "create" && password.length < 8) {
      setErrorMessage("Kata sandi minimal 8 karakter.");
      return;
    }
    if (mode === "edit" && password.length > 0 && password.length < 8) {
      setErrorMessage("Kata sandi baru minimal 8 karakter.");
      return;
    }

    setSubmitting(true);
    try {
      const endpoint =
        mode === "create" ? "/api/admin/users" : `/api/admin/users/${user?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          role,
          nimOrNidn,
          angkatan,
          graduationYear,
          githubUsername,
          bio,
          emailVerified,
          ...(mode === "create"
            ? { password }
            : password
              ? { newPassword: password }
              : {}),
        }),
      });

      const data = (await response.json()) as {
        message?: string;
        user?: AdminUserDto;
      };

      if (!response.ok) {
        const message = data.message ?? "Gagal menyimpan data pengguna.";
        setErrorMessage(message);
        toast.error(message);
        return;
      }

      onSaved(
        mode === "create"
          ? `Akun ${data.user?.email ?? email} berhasil dibuat.`
          : `Data akun ${data.user?.email ?? email} berhasil diperbarui.`,
      );
      onClose();
    } catch {
      const message = "Terjadi kesalahan jaringan saat menyimpan data.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-user-modal-title"
      onClick={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[#f2eeda]/20 bg-[#141414] p-6 text-[#f2eeda] shadow-2xl sm:p-8">
        <div className="mb-6 flex items-start justify-between gap-4 border-b border-[#f2eeda]/12 pb-4">
          <div className="space-y-1">
            <p className="relative pl-4 text-[11px] tracking-[0.14em] text-[#8c8a7f] before:absolute before:left-0 before:top-1/2 before:h-[0.45rem] before:w-[0.45rem] before:-translate-y-1/2 before:rounded-full before:bg-[#ee6436] before:content-['']">
              {mode === "create" ? "PROVISIONING AKUN" : "PEMBARUAN PROFIL & ROLE"}
            </p>
            <h2
              id="admin-user-modal-title"
              className="text-3xl font-medium uppercase leading-none font-[SCHABO,sans-serif]"
            >
              {mode === "create" ? "Tambah Akun Baru" : "Edit Pengguna"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Tutup modal"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-[#f2eeda]/15 text-[#8c8a7f] transition-colors hover:border-[#f2eeda] hover:text-[#f2eeda]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs normal-case text-red-300 font-[Host_Grotesk,sans-serif]"
            >
              {errorMessage}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="modal-name"
                className="block text-[11px] tracking-[0.12em] text-[#8c8a7f]"
              >
                Nama Lengkap <span className="text-[#ee6436]">*</span>
              </label>
              <input
                id="modal-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dr. Hendra Wijaya, M.Kom."
                className="w-full rounded-lg border border-[#f2eeda]/15 bg-[#1d1d1d] px-4 py-2.5 text-sm normal-case text-[#f2eeda] placeholder:text-[#8c8a7f]/60 font-[Host_Grotesk,sans-serif] focus:border-[#ee6436] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="modal-email"
                className="block text-[11px] tracking-[0.12em] text-[#8c8a7f]"
              >
                Email <span className="text-[#ee6436]">*</span>
              </label>
              <input
                id="modal-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@halloflegacy.ac.id"
                className="w-full rounded-lg border border-[#f2eeda]/15 bg-[#1d1d1d] px-4 py-2.5 text-sm normal-case text-[#f2eeda] placeholder:text-[#8c8a7f]/60 font-[Host_Grotesk,sans-serif] focus:border-[#ee6436] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="modal-role"
                className="block text-[11px] tracking-[0.12em] text-[#8c8a7f]"
              >
                Role Akun <span className="text-[#ee6436]">*</span>
              </label>
              <select
                id="modal-role"
                value={role}
                disabled={isEditingSelf}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full rounded-lg border border-[#f2eeda]/15 bg-[#1d1d1d] px-4 py-2.5 text-sm normal-case text-[#f2eeda] font-[Host_Grotesk,sans-serif] focus:border-[#ee6436] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
              >
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              {isEditingSelf && (
                <p className="text-[11px] normal-case text-[#8c8a7f] font-[Host_Grotesk,sans-serif]">
                  Role ADMIN milik sendiri tidak dapat diturunkan.
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="modal-password"
                className="block text-[11px] tracking-[0.12em] text-[#8c8a7f]"
              >
                {mode === "create" ? (
                  <>
                    Kata Sandi Awal <span className="text-[#ee6436]">*</span>
                  </>
                ) : (
                  "Reset Kata Sandi (Opsional)"
                )}
              </label>
              <div className="relative">
                <input
                  id="modal-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={
                    mode === "create"
                      ? "Minimal 8 karakter"
                      : "Kosongkan jika tidak diubah"
                  }
                  className="w-full rounded-lg border border-[#f2eeda]/15 bg-[#1d1d1d] py-2.5 pl-4 pr-10 text-sm normal-case text-[#f2eeda] placeholder:text-[#8c8a7f]/60 font-[Host_Grotesk,sans-serif] focus:border-[#ee6436] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? "Sembunyikan kata sandi"
                      : "Tampilkan kata sandi"
                  }
                  className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3 text-[#8c8a7f] hover:text-[#f2eeda]"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <label
                htmlFor="modal-nim"
                className="block text-[11px] tracking-[0.12em] text-[#8c8a7f]"
              >
                NIM / NIDN
              </label>
              <input
                id="modal-nim"
                type="text"
                value={nimOrNidn}
                onChange={(e) => setNimOrNidn(e.target.value)}
                placeholder="0415088501"
                className="w-full rounded-lg border border-[#f2eeda]/15 bg-[#1d1d1d] px-4 py-2.5 text-sm normal-case text-[#f2eeda] placeholder:text-[#8c8a7f]/60 font-[Host_Grotesk,sans-serif] focus:border-[#ee6436] focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="modal-angkatan"
                className="block text-[11px] tracking-[0.12em] text-[#8c8a7f]"
              >
                Angkatan <span className="text-[#ee6436]">*</span>
              </label>
              <select
                id="modal-angkatan"
                required
                value={angkatan}
                onChange={(e) => setAngkatan(e.target.value)}
                className="w-full rounded-lg border border-[#f2eeda]/15 bg-[#1d1d1d] px-4 py-2.5 text-sm normal-case text-[#f2eeda] font-[Host_Grotesk,sans-serif] focus:border-[#ee6436] focus:outline-none"
              >
                <option value="" disabled>
                  {angkatanOptions.length > 0
                    ? "Pilih angkatan"
                    : "Memuat angkatan..."}
                </option>
                {(angkatan &&
                !angkatanOptions.includes(Number(angkatan)) &&
                Number.isInteger(Number(angkatan))
                  ? [...angkatanOptions, Number(angkatan)].sort((a, b) => a - b)
                  : angkatanOptions
                ).map((option) => (
                  <option key={option} value={String(option)}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="modal-grad"
                className="block text-[11px] tracking-[0.12em] text-[#8c8a7f]"
              >
                Tahun Lulus
              </label>
              <input
                id="modal-grad"
                type="number"
                min={1990}
                max={2100}
                value={graduationYear}
                onChange={(e) => setGraduationYear(e.target.value)}
                placeholder="2026"
                className="w-full rounded-lg border border-[#f2eeda]/15 bg-[#1d1d1d] px-4 py-2.5 text-sm normal-case text-[#f2eeda] placeholder:text-[#8c8a7f]/60 font-[Host_Grotesk,sans-serif] focus:border-[#ee6436] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label
                htmlFor="modal-github"
                className="block text-[11px] tracking-[0.12em] text-[#8c8a7f]"
              >
                Username GitHub
              </label>
              <input
                id="modal-github"
                type="text"
                value={githubUsername}
                onChange={(e) => setGithubUsername(e.target.value)}
                placeholder="username-github"
                className="w-full rounded-lg border border-[#f2eeda]/15 bg-[#1d1d1d] px-4 py-2.5 text-sm normal-case text-[#f2eeda] placeholder:text-[#8c8a7f]/60 font-[Host_Grotesk,sans-serif] focus:border-[#ee6436] focus:outline-none"
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-xs text-[#f2eeda]">
                <input
                  type="checkbox"
                  checked={emailVerified}
                  onChange={(e) => setEmailVerified(e.target.checked)}
                  className="h-4 w-4 rounded border-[#f2eeda]/25 bg-[#1d1d1d] accent-[#ee6436]"
                />
                Email Terverifikasi
              </label>
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="modal-bio"
              className="block text-[11px] tracking-[0.12em] text-[#8c8a7f]"
            >
              Bio / Catatan Profil
            </label>
            <textarea
              id="modal-bio"
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Bidang keahlian, lab, atau deskripsi singkat..."
              className="w-full rounded-lg border border-[#f2eeda]/15 bg-[#1d1d1d] px-4 py-2.5 text-sm normal-case text-[#f2eeda] placeholder:text-[#8c8a7f]/60 font-[Host_Grotesk,sans-serif] focus:border-[#ee6436] focus:outline-none"
            />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-[#f2eeda]/12 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="inline-flex min-h-12 cursor-pointer items-center justify-center rounded-lg border border-[#f2eeda]/20 px-6 text-[11px] font-semibold tracking-[0.12em] text-[#8c8a7f] transition-colors hover:border-[#f2eeda] hover:text-[#f2eeda]"
            >
              BATAL
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="relative inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 border border-[#262626] bg-[#1a1a1a] px-7 text-[11px] font-semibold tracking-[0.14em] text-[#f2eeda] transition-colors hover:border-[#8c8a7f] hover:bg-[#242424] disabled:opacity-60"
            >
              <span
                aria-hidden="true"
                className="before:absolute before:right-px before:bottom-1/4 before:h-4 before:w-px before:bg-[#f2eeda] before:content-[''] after:absolute after:top-1/4 after:left-px after:h-4 after:w-px after:bg-[#f2eeda] after:content-['']"
              />
              {submitting
                ? "MENYIMPAN..."
                : mode === "create"
                  ? "BUAT AKUN PENGGUNA"
                  : "SIMPAN PERUBAHAN"}
              <ArrowRight className="h-4 w-4 text-[#ee6436]" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
