"use client";

import type { ProjectInvitationDraft } from "@/lib/projects/client";

export default function ProjectInvitationDrafts({
  invitations,
  projectTitle,
}: {
  invitations: ProjectInvitationDraft[];
  projectTitle: string;
}) {
  if (invitations.length === 0) return null;

  function openEmailDraft(invitation: ProjectInvitationDraft) {
    const registrationUrl = new URL("/register", window.location.origin);
    registrationUrl.searchParams.set("invite", invitation.token);
    registrationUrl.searchParams.set("email", invitation.email);

    const subject = `Undangan collaborator: ${projectTitle}`;
    const body = [
      `Halo,`,
      ``,
      `Kamu diundang untuk bergabung sebagai collaborator pada proyek "${projectTitle}" di Hall of Legacy.`,
      `Daftar menggunakan email ini agar kamu otomatis ditambahkan ke tim:`,
      registrationUrl.toString(),
      ``,
      `Tautan ini berlaku selama 30 hari.`,
    ].join("\n");
    const mailto = `mailto:${invitation.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    window.open(mailto, "_blank");
  }

  return (
    <div className="mt-4 border border-[#ee6436]/25 bg-[#ee6436]/5 p-4">
      <p className="text-[9px] tracking-[0.12em] text-[#ff936d]">
        KIRIM DRAFT UNDANGAN
      </p>
      <p className="mt-2 text-xs normal-case leading-5 text-[#b8b5a8]">
        Buka aplikasi email untuk mengirim tautan registrasi kepada collaborator
        yang belum memiliki akun.
      </p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {invitations.map((invitation) => (
          <li key={invitation.email}>
            <button
              className="min-h-9 border border-white/15 px-3 text-[9px] normal-case text-[#d8d4c2] transition-colors hover:border-[#ee6436] hover:text-[#ff936d]"
              onClick={() => openEmailDraft(invitation)}
              type="button"
            >
              {invitation.email}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
