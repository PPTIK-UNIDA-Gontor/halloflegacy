"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Eye,
  EyeOff,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { authClient, signOut, useSession } from "@/lib/auth/client";
import { acceptProjectInvitation } from "@/lib/projects/client";
import { getAvailableAngkatas } from "@/lib/angkatas/client";

type AuthMode = "login" | "register";

type AuthPortalProps = {
  mode: AuthMode;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const authStats = [
  ["Akses Portal", "Vault"],
  ["Otentikasi", "Verified"],
] as const;

function mapAuthError(message?: string, code?: string): string {
  const normalizedCode = code?.toUpperCase() ?? "";
  if (
    normalizedCode.includes("INVALID_EMAIL_OR_PASSWORD") ||
    normalizedCode.includes("INVALID_PASSWORD") ||
    normalizedCode.includes("USER_NOT_FOUND")
  ) {
    return "Email atau kata sandi tidak sesuai.";
  }
  if (normalizedCode.includes("USER_ALREADY_EXISTS")) {
    return "Email sudah terdaftar. Silakan masuk dengan akun tersebut.";
  }
  if (normalizedCode.includes("PASSWORD_TOO_SHORT")) {
    return "Kata sandi minimal 8 karakter.";
  }
  if (normalizedCode.includes("INVALID_EMAIL")) {
    return "Format alamat email tidak valid.";
  }
  return message || "Terjadi kendala saat memproses otentikasi.";
}

function resolveRedirectTarget(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/";
  }
  return raw;
}

export default function AuthPortal({ mode }: AuthPortalProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = resolveRedirectTarget(searchParams.get("redirect"));
  const inviteToken = searchParams.get("invite");
  const inviteEmail = searchParams.get("email");
  const inviteQuery = inviteToken
    ? `?${new URLSearchParams({
        invite: inviteToken,
        ...(inviteEmail ? { email: inviteEmail } : {}),
      }).toString()}`
    : "";
  const { data: session, isPending: sessionLoading } = useSession();
  const processedInviteToken = useRef<string | null>(null);

  const [zoneTime, setZoneTime] = useState("WIB __ --:--");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Shared & Login fields
  const [email, setEmail] = useState(inviteEmail ?? "");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);

  // Register fields
  const [name, setName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [nimOrNidn, setNimOrNidn] = useState("");
  const [angkatan, setAngkatan] = useState("");
  const [angkatanOptions, setAngkatanOptions] = useState<number[]>([]);
  const [githubUsername, setGithubUsername] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "Asia/Jakarta",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).formatToParts(new Date());
      const hour = Number(parts.find((part) => part.type === "hour")?.value);
      const minute =
        parts.find((part) => part.type === "minute")?.value ?? "00";
      setZoneTime(`WIB __ ${String(hour).padStart(2, "0")}:${minute}`);
    };

    updateTime();
    const interval = window.setInterval(updateTime, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    let cancelled = false;
    getAvailableAngkatas()
      .then((availableAngkatas) => {
        if (!cancelled) {
          setAngkatanOptions(availableAngkatas);
        }
      })
      .catch(() => {
        // Daftar angkatan hanya dipakai pada form registrasi.
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (
      !inviteToken ||
      !session?.user ||
      processedInviteToken.current === inviteToken
    ) {
      return;
    }

    processedInviteToken.current = inviteToken;
    void acceptProjectInvitation(inviteToken)
      .then(() => {
        setSuccessMessage("Undangan diterima. Anda sudah bergabung ke proyek.");
        router.replace("/proyek-saya");
        router.refresh();
      })
      .catch((error: unknown) => {
        processedInviteToken.current = null;
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Gagal menerima undangan proyek.",
        );
      });
  }, [inviteToken, router, session?.user]);

  const isLogin = mode === "login";

  async function handleLoginSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedEmail = email.trim();
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setErrorMessage("Masukkan alamat email yang valid.");
      return;
    }
    if (!password) {
      setErrorMessage("Kata sandi wajib diisi.");
      return;
    }

    setSubmitting(true);
    try {
      const { data, error } = await authClient.signIn.email({
        email: trimmedEmail,
        password,
        rememberMe,
      });

      if (error) {
        setErrorMessage(mapAuthError(error.message, error.code));
        return;
      }

      if (inviteToken) {
        processedInviteToken.current = inviteToken;
        try {
          await acceptProjectInvitation(inviteToken);
          setSuccessMessage("Undangan diterima. Mengarahkan ke proyek...");
          router.push("/proyek-saya");
          router.refresh();
          return;
        } catch (error) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Gagal menerima undangan proyek.",
          );
          return;
        }
      }

      const signedInUser = data?.user as { role?: string } | undefined;
      const destination = searchParams.get("redirect")
        ? redirectTo
        : signedInUser?.role === "ADMIN"
          ? "/admin"
          : signedInUser?.role === "MODERATOR"
            ? "/moderator"
            : signedInUser?.role === "LECTURER"
              ? "/dosen"
              : "/";

      setSuccessMessage("Berhasil masuk. Mengarahkan...");
      router.push(destination);
      router.refresh();
    } catch {
      setErrorMessage("Gagal terhubung ke layanan otentikasi.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRegisterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedNim = nimOrNidn.trim();
    const trimmedGithub = githubUsername.trim().replace(/^@+/, "");
    const trimmedAngkatan = angkatan.trim();

    if (trimmedName.length < 2) {
      setErrorMessage("Nama lengkap minimal 2 karakter.");
      return;
    }
    if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setErrorMessage("Masukkan alamat email yang valid.");
      return;
    }
    if (password.length < 8) {
      setErrorMessage("Kata sandi minimal 8 karakter.");
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    if (!trimmedAngkatan) {
      setErrorMessage("Angkatan wajib dipilih.");
      return;
    }

    const parsedAngkatan = Number(trimmedAngkatan);
    if (
      !Number.isInteger(parsedAngkatan) ||
      parsedAngkatan < 1990 ||
      parsedAngkatan > 2100
    ) {
      setErrorMessage("Angkatan harus berupa tahun yang valid (1990-2100).");
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await authClient.signUp.email({
        name: trimmedName,
        email: trimmedEmail,
        password,
        ...(trimmedNim ? { nimOrNidn: trimmedNim } : {}),
        angkatan: parsedAngkatan,
        ...(trimmedGithub ? { githubUsername: trimmedGithub } : {}),
      });

      if (error) {
        setErrorMessage(mapAuthError(error.message, error.code));
        return;
      }

      if (inviteToken) {
        processedInviteToken.current = inviteToken;
        try {
          await acceptProjectInvitation(inviteToken);
          setSuccessMessage("Akun dibuat dan undangan collaborator diterima.");
          router.push("/proyek-saya");
          router.refresh();
          return;
        } catch (error) {
          setErrorMessage(
            error instanceof Error
              ? `Akun berhasil dibuat, tetapi undangan belum diterima: ${error.message}`
              : "Akun berhasil dibuat, tetapi undangan belum diterima.",
          );
          return;
        }
      }

      setSuccessMessage("Akun kreator terdaftar. Mengarahkan ke beranda...");
      router.push(redirectTo);
      router.refresh();
    } catch {
      setErrorMessage("Gagal terhubung ke layanan pendaftaran.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    setErrorMessage(null);
    try {
      await signOut();
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#141414] text-[12px] uppercase text-[#f2eeda] font-[Geist_Mono,monospace] [&_a]:text-inherit [&_a]:no-underline">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 [background-image:linear-gradient(to_right,rgba(242,238,218,0.055)_1px,transparent_1px),linear-gradient(to_bottom,rgba(242,238,218,0.055)_1px,transparent_1px)] [background-position:center] [background-size:60px_60px] [mask-image:linear-gradient(to_bottom,black,transparent_80%)]"
      />

      <section className="mx-auto min-h-svh w-full max-w-[2000px] p-4 pt-24 sm:pt-28 max-[600px]:p-3 max-[600px]:pt-22">
        <div className="relative min-h-[calc(100svh-8rem)] w-full overflow-hidden bg-[#262626] [clip-path:polygon(4rem_0,calc(100%_-_4rem)_0,100%_4rem,100%_calc(100%_-_4rem),calc(100%_-_4rem)_100%,4rem_100%,0_calc(100%_-_4rem),0_4rem)] max-[1000px]:[clip-path:none] max-[600px]:rounded-lg">
          <Image
            alt="Latar arsitektur ruang pamer Hall of Legacy"
            className="absolute animate-[home-hero-arrive_1.8s_cubic-bezier(0.2,0.7,0.2,1)_both] object-cover opacity-30 motion-reduce:animate-none"
            fill
            priority
            sizes="100vw"
            src="/hero.jpg"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 z-1 animate-[home-scan_30s_linear_infinite] [background:repeating-linear-gradient(to_bottom,rgba(242,238,218,0.07)_0,rgba(242,238,218,0.07)_1px,transparent_1px,transparent_9px)] max-[1000px]:hidden motion-reduce:animate-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 z-1 bg-[linear-gradient(125deg,rgba(14,14,14,0.92)_0%,rgba(20,20,20,0.82)_55%,rgba(14,14,14,0.94)_100%)]"
          />

          <div className="relative z-2 grid min-h-[calc(100svh-8rem)] grid-cols-1 items-center gap-10 px-[clamp(1.25rem,5vw,5rem)] py-[clamp(2.5rem,5vw,4.5rem)] lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            {/* Left Editorial Column */}
            <div className="flex h-full flex-col justify-between gap-10">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded border border-[#f2eeda]/20 bg-[#f2eeda]/6 px-4 py-[0.65rem] backdrop-blur-md">
                  {zoneTime}
                </span>
                <span className="rounded border border-[#f2eeda]/15 bg-[#141414]/70 px-4 py-[0.65rem] text-[#8c8a7f]">
                  {isLogin ? "ACCESS GATE // 01" : "CREATOR REGISTRY // 02"}
                </span>
              </div>

              <div className="space-y-6">
                
                <h1 className="animate-[home-rise-in_900ms_150ms_both] text-[clamp(3.6rem,7.2vw,6.8rem)] font-medium uppercase leading-[0.92] tracking-[-0.02em] font-[SCHABO,sans-serif] motion-reduce:animate-none">
                  {isLogin ? (
                    <>
                      Masuk
                      <br />
                      Hall of Legacy
                    </>
                  ) : (
                    <>
                      Daftar
                      <br />
                      Jejak Kreator
                    </>
                  )}
                </h1>
                <p className="max-w-xl text-[clamp(1rem,1.15vw,1.25rem)] leading-[1.35] normal-case text-[#d8d4c2] font-[Host_Grotesk,sans-serif]">
                  {isLogin
                    ? "Masuk untuk mengelola portofolio karya, melacak perkembangan teknologi, dan terhubung dengan kreator lintas angkatan Program Studi Teknik Informatika."
                    : "Buat akun kreator untuk mendokumentasikan proyek perkuliahan, riset, lomba, hingga tugas akhir agar menjadi warisan teknologi bagi generasi berikutnya."}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 max-[600px]:grid-cols-1">
                {authStats.map(([label, value]) => (
                  <div
                    className="flex min-h-28 flex-col justify-between rounded-lg border border-[#f2eeda]/15 bg-[#262626]/85 p-5 backdrop-blur-sm"
                    key={label}
                  >
                    <p className="relative pl-4 text-[11px] text-[#8c8a7f] before:absolute before:left-0 before:top-1/2 before:h-[0.45rem] before:w-[0.45rem] before:-translate-y-1/2 before:rounded-full before:bg-[#ee6436] before:content-['']">
                      {label}
                    </p>
                    <p className="text-[clamp(2rem,3vw,3rem)] font-medium uppercase leading-[0.88] font-[SCHABO,sans-serif]">
                      {value}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Auth Terminal Column */}
            <div className="w-full max-w-xl justify-self-center lg:justify-self-end">
              <div className="relative rounded-xl border border-[#f2eeda]/18 bg-[#141414]/95 p-6 shadow-2xl backdrop-blur-md sm:p-8">
                {/* Mode Tabs */}
                <div className="mb-7 grid grid-cols-2 gap-2 rounded-lg border border-[#f2eeda]/12 bg-[#1b1b1b] p-1.5">
                  <Link
                    href={`/login${inviteQuery}`}
                    className={`flex items-center justify-center rounded-md px-4 py-2.5 text-[11px] font-semibold tracking-[0.12em] transition-colors ${
                      isLogin
                        ? "bg-[#f2eeda] text-[#141414]!"
                        : "text-[#8c8a7f]! hover:text-[#f2eeda]!"
                    }`}
                  >
                    01 / LOGIN
                  </Link>
                  <Link
                    href={`/register${inviteQuery}`}
                    className={`flex items-center justify-center rounded-md px-4 py-2.5 text-[11px] font-semibold tracking-[0.12em] transition-colors ${
                      !isLogin
                        ? "bg-[#f2eeda] text-[#141414]!"
                        : "text-[#8c8a7f]! hover:text-[#f2eeda]!"
                    }`}
                  >
                    02 / REGISTER
                  </Link>
                </div>

                {sessionLoading ? (
                  <div className="space-y-4 py-12 text-center text-[#8c8a7f]">
                    <div className="mx-auto h-6 w-6 animate-spin rounded-full border-2 border-[#f2eeda]/20 border-t-[#ee6436]" />
                    <p className="tracking-[0.14em]">MEMERIKSA SESI AKTIF...</p>
                  </div>
                ) : session?.user ? (
                  <div className="space-y-6">
                    {errorMessage && (
                      <div
                        className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs normal-case text-red-300"
                        role="alert"
                      >
                        {errorMessage}
                      </div>
                    )}
                    <div className="flex items-start gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 normal-case">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                      <div className="space-y-1">
                        <p className="font-[Geist_Mono,monospace] text-[11px] uppercase tracking-[0.12em] text-emerald-300">
                          Sesi Terverifikasi
                        </p>
                        <p className="font-[Host_Grotesk,sans-serif] text-sm text-[#f2eeda]">
                          Anda masuk sebagai{" "}
                          <span className="font-semibold">
                            {session.user.name}
                          </span>
                          .
                        </p>
                      </div>
                    </div>

                    <div className="grid gap-3 rounded-lg border border-[#f2eeda]/12 bg-[#1c1c1c] p-4 text-[11px]">
                      <div className="flex items-center justify-between gap-4 border-b border-[#f2eeda]/10 pb-2.5">
                        <span className="text-[#8c8a7f]">EMAIL</span>
                        <span className="truncate normal-case text-[#f2eeda]">
                          {session.user.email}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-4 border-b border-[#f2eeda]/10 pb-2.5">
                        <span className="text-[#8c8a7f]">PERAN</span>
                        <span className="inline-flex items-center gap-1.5 text-[#ee6436]">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          {session.user.role ?? "STUDENT"}
                        </span>
                      </div>
                      {session.user.nimOrNidn && (
                        <div className="flex items-center justify-between gap-4 border-b border-[#f2eeda]/10 pb-2.5">
                          <span className="text-[#8c8a7f]">NIM / NIDN</span>
                          <span className="text-[#f2eeda]">
                            {session.user.nimOrNidn}
                          </span>
                        </div>
                      )}
                      {session.user.angkatan && (
                        <div className="flex items-center justify-between gap-4">
                          <span className="text-[#8c8a7f]">ANGKATAN</span>
                          <span className="text-[#f2eeda]">
                            {session.user.angkatan}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      {session.user.role === "ADMIN" ? (
                        <Link
                          href="/admin"
                          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[#ee6436]/50 bg-[#ee6436]/15 px-4 text-[11px] font-semibold tracking-[0.12em] text-[#ff8b64]! transition-colors hover:bg-[#ee6436] hover:text-black!"
                        >
                          PANEL ADMIN
                          <ArrowUpRight className="h-4 w-4" />
                        </Link>
                      ) : (
                        <Link
                          href="/hall-of-legacy"
                          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[#f2eeda]/20 bg-[#262626] px-4 text-[11px] font-semibold tracking-[0.12em] text-[#f2eeda] transition-colors hover:border-[#f2eeda] hover:bg-[#f2eeda] hover:text-[#141414]!"
                        >
                          JELAJAHI KARYA
                          <ArrowUpRight className="h-4 w-4" />
                        </Link>
                      )}
                      <button
                        type="button"
                        onClick={handleSignOut}
                        disabled={signingOut}
                        className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-4 text-[11px] font-semibold tracking-[0.12em] text-red-400 transition-colors hover:bg-red-500 hover:text-black disabled:opacity-50"
                      >
                        <LogOut className="h-4 w-4" />
                        {signingOut ? "KELUAR..." : "KELUAR SESI"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <form
                    onSubmit={isLogin ? handleLoginSubmit : handleRegisterSubmit}
                    className="space-y-4"
                    noValidate
                  >
                    {inviteToken && (
                      <div className="rounded-lg border border-[#ee6436]/30 bg-[#ee6436]/8 px-4 py-3 text-xs normal-case leading-5 text-[#e2a66f]">
                        {isLogin
                          ? "Masuk dengan akun yang menerima undangan untuk bergabung ke proyek."
                          : "Daftar menggunakan email penerima undangan agar otomatis ditambahkan ke proyek."}
                      </div>
                    )}
                    <div className="mb-2 space-y-1">
                      <h2 className="text-2xl font-medium uppercase leading-none tracking-[-0.01em] font-[SCHABO,sans-serif] text-[#f2eeda]">
                        {isLogin ? "Autentikasi Kreator" : "Registrasi Akun Baru"}
                      </h2>
                   
                    </div>

                    {errorMessage && (
                      <div
                        role="alert"
                        className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs normal-case text-red-300 font-[Host_Grotesk,sans-serif]"
                      >
                        {errorMessage}
                      </div>
                    )}

                    {successMessage && (
                      <div
                        role="status"
                        className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs normal-case text-emerald-300 font-[Host_Grotesk,sans-serif]"
                      >
                        {successMessage}
                      </div>
                    )}

                    {!isLogin && (
                      <div className="space-y-1.5">
                        <label
                          htmlFor="auth-name"
                          className="block text-[11px] tracking-[0.12em] text-[#8c8a7f]"
                        >
                          Nama Lengkap <span className="text-[#ee6436]">*</span>
                        </label>
                        <input
                          id="auth-name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Contoh: Aulia Rahman"
                          className="w-full rounded-lg border border-[#f2eeda]/15 bg-[#1d1d1d] px-4 py-3 text-sm normal-case text-[#f2eeda] placeholder:text-[#8c8a7f]/60 font-[Host_Grotesk,sans-serif] transition-colors focus:border-[#ee6436] focus:outline-none"
                        />
                      </div>
                    )}

                    <div className="space-y-1.5">
                      <label
                        htmlFor="auth-email"
                        className="block text-[11px] tracking-[0.12em] text-[#8c8a7f]"
                      >
                        Alamat Email <span className="text-[#ee6436]">*</span>
                      </label>
                      <input
                        id="auth-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                        readOnly={Boolean(inviteToken)}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="nama@kampus.ac.id"
                        className="w-full rounded-lg border border-[#f2eeda]/15 bg-[#1d1d1d] px-4 py-3 text-sm normal-case text-[#f2eeda] placeholder:text-[#8c8a7f]/60 font-[Host_Grotesk,sans-serif] transition-colors focus:border-[#ee6436] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="auth-password"
                        className="block text-[11px] tracking-[0.12em] text-[#8c8a7f]"
                      >
                        Kata Sandi <span className="text-[#ee6436]">*</span>
                      </label>
                      <div className="relative">
                        <input
                          id="auth-password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          autoComplete={
                            isLogin ? "current-password" : "new-password"
                          }
                          required
                          minLength={isLogin ? 1 : 8}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder={
                            isLogin ? "Masukkan kata sandi" : "Minimal 8 karakter"
                          }
                          className="w-full rounded-lg border border-[#f2eeda]/15 bg-[#1d1d1d] py-3 pl-4 pr-11 text-sm normal-case text-[#f2eeda] placeholder:text-[#8c8a7f]/60 font-[Host_Grotesk,sans-serif] transition-colors focus:border-[#ee6436] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={
                            showPassword
                              ? "Sembunyikan kata sandi"
                              : "Tampilkan kata sandi"
                          }
                          className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3.5 text-[#8c8a7f] transition-colors hover:text-[#f2eeda]"
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </div>

                    {isLogin ? (
                      <div className="flex items-center justify-between pt-1">
                        <label className="inline-flex cursor-pointer items-center gap-2.5 text-[11px] text-[#8c8a7f] hover:text-[#f2eeda]">
                          <input
                            type="checkbox"
                            checked={rememberMe}
                            onChange={(e) => setRememberMe(e.target.checked)}
                            className="h-4 w-4 rounded border-[#f2eeda]/25 bg-[#1d1d1d] accent-[#ee6436]"
                          />
                          Ingat sesi ini
                        </label>
                   
                      </div>
                    ) : (
                      <>
                        <div className="space-y-1.5">
                          <label
                            htmlFor="auth-confirm-password"
                            className="block text-[11px] tracking-[0.12em] text-[#8c8a7f]"
                          >
                            Konfirmasi Kata Sandi{" "}
                            <span className="text-[#ee6436]">*</span>
                          </label>
                          <div className="relative">
                            <input
                              id="auth-confirm-password"
                              name="confirmPassword"
                              type={showConfirmPassword ? "text" : "password"}
                              autoComplete="new-password"
                              required
                              value={confirmPassword}
                              onChange={(e) =>
                                setConfirmPassword(e.target.value)
                              }
                              placeholder="Ulangi kata sandi"
                              className="w-full rounded-lg border border-[#f2eeda]/15 bg-[#1d1d1d] py-3 pl-4 pr-11 text-sm normal-case text-[#f2eeda] placeholder:text-[#8c8a7f]/60 font-[Host_Grotesk,sans-serif] transition-colors focus:border-[#ee6436] focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                setShowConfirmPassword((prev) => !prev)
                              }
                              aria-label={
                                showConfirmPassword
                                  ? "Sembunyikan konfirmasi kata sandi"
                                  : "Tampilkan konfirmasi kata sandi"
                              }
                              className="absolute inset-y-0 right-0 flex cursor-pointer items-center px-3.5 text-[#8c8a7f] transition-colors hover:text-[#f2eeda]"
                            >
                              {showConfirmPassword ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-2">
                          <div className="space-y-1.5">
                            <label
                              htmlFor="auth-nim"
                              className="block text-[11px] tracking-[0.12em] text-[#8c8a7f]"
                            >
                              NIM / NIDN{" "}
                              <span className="text-[#8c8a7f]/60">
                                (Opsional)
                              </span>
                            </label>
                            <input
                              id="auth-nim"
                              name="nimOrNidn"
                              type="text"
                              value={nimOrNidn}
                              onChange={(e) => setNimOrNidn(e.target.value)}
                              placeholder="2110511001"
                              className="w-full rounded-lg border border-[#f2eeda]/15 bg-[#1d1d1d] px-4 py-2.5 text-sm normal-case text-[#f2eeda] placeholder:text-[#8c8a7f]/60 font-[Host_Grotesk,sans-serif] transition-colors focus:border-[#ee6436] focus:outline-none"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label
                              htmlFor="auth-angkatan"
                              className="block text-[11px] tracking-[0.12em] text-[#8c8a7f]"
                            >
                              Angkatan{" "}
                              <span className="text-[#ee6436]">*</span>
                            </label>
                            <select
                              id="auth-angkatan"
                              name="angkatan"
                              required
                              value={angkatan}
                              onChange={(e) => setAngkatan(e.target.value)}
                              className="w-full rounded-lg border border-[#f2eeda]/15 bg-[#1d1d1d] px-4 py-2.5 text-sm normal-case text-[#f2eeda] font-[Host_Grotesk,sans-serif] transition-colors focus:border-[#ee6436] focus:outline-none"
                            >
                              <option value="" disabled>
                                {angkatanOptions.length > 0
                                  ? "Pilih angkatan"
                                  : "Memuat angkatan..."}
                              </option>
                              {angkatanOptions.map((option) => (
                                <option key={option} value={String(option)}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label
                            htmlFor="auth-github"
                            className="block text-[11px] tracking-[0.12em] text-[#8c8a7f]"
                          >
                            Username GitHub{" "}
                            <span className="text-[#8c8a7f]/60">
                              (Opsional)
                            </span>
                          </label>
                          <input
                            id="auth-github"
                            name="githubUsername"
                            type="text"
                            value={githubUsername}
                            onChange={(e) => setGithubUsername(e.target.value)}
                            placeholder="username-github"
                            className="w-full rounded-lg border border-[#f2eeda]/15 bg-[#1d1d1d] px-4 py-2.5 text-sm normal-case text-[#f2eeda] placeholder:text-[#8c8a7f]/60 font-[Host_Grotesk,sans-serif] transition-colors focus:border-[#ee6436] focus:outline-none"
                          />
                        </div>
                      </>
                    )}

                    {/* Architectural CTA Button matching Home ContactSection */}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="relative mt-2 inline-flex min-h-[56px] w-full cursor-pointer items-center justify-center gap-2.5 border border-[#262626] bg-[#1a1a1a] px-8 text-[0.75rem] font-semibold tracking-[0.14em] text-[#f2eeda] transition-colors duration-300 hover:border-[#8c8a7f] hover:bg-[#222222] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <span
                        aria-hidden="true"
                        className="before:absolute before:right-[-1px] before:bottom-1/4 before:h-5 before:w-px before:bg-[#f2eeda] before:content-[''] after:absolute after:top-1/4 after:left-[-1px] after:h-5 after:w-px after:bg-[#f2eeda] after:content-['']"
                      />
                      {submitting
                        ? isLogin
                          ? "MEMVERIFIKASI..."
                          : "MENDAFTARKAN..."
                        : isLogin
                          ? "MASUK KE HALL OF LEGACY"
                          : "DAFTARKAN AKUN KREATOR"}
                      <ArrowRight className="h-4 w-4 text-[#ee6436]" />
                    </button>

                    <div className="border-t border-[#f2eeda]/10 pt-4 text-center text-[11px] normal-case text-[#8c8a7f] font-[Host_Grotesk,sans-serif]">
                      {isLogin ? (
                        <>
                          Belum punya akun kreator?{" "}
                          <Link
                            href={`/register${inviteQuery}`}
                            className="font-semibold text-[#f2eeda]! underline decoration-[#ee6436]/60 underline-offset-4 hover:text-[#ee6436]!"
                          >
                            Daftar sekarang
                          </Link>
                        </>
                      ) : (
                        <>
                          Sudah memiliki akun?{" "}
                          <Link
                            href={`/login${inviteQuery}`}
                            className="font-semibold text-[#f2eeda]! underline decoration-[#ee6436]/60 underline-offset-4 hover:text-[#ee6436]!"
                          >
                            Masuk di sini
                          </Link>
                        </>
                      )}
                    </div>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
