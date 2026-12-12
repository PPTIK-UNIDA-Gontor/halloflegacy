"use client";

import { useState, type FormEvent } from "react";
import { LoaderCircle, UserPlus, X } from "lucide-react";
import {
  findProjectCollaboratorByEmail,
  type ProjectCollaborator,
} from "@/lib/projects/client";
import { MAX_PROJECT_COLLABORATORS } from "@/lib/projects/options";

export default function ProjectCollaboratorPicker({
  value,
  onChange,
}: {
  value: ProjectCollaborator[];
  onChange: (collaborators: ProjectCollaborator[]) => void;
}) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    const normalizedEmail = email.trim().toLowerCase();
    setLoading(true);
    try {
      const collaborator = await findProjectCollaboratorByEmail(normalizedEmail);
      if (value.some((member) => member.id === collaborator.id)) {
        setErrorMessage("Akun tersebut sudah ditambahkan ke tim proyek.");
        return;
      }

      onChange([...value, collaborator]);
      setEmail("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Gagal mencari akun collaborator.",
      );
    } finally {
      setLoading(false);
    }
  }

  function removeCollaborator(id: string) {
    onChange(value.filter((collaborator) => collaborator.id !== id));
  }

  return (
    <div>
      <form className="flex flex-col gap-3 sm:flex-row" onSubmit={handleAdd}>
        <label className="min-w-0 flex-1">
          <span className="text-[11px] tracking-[0.12em] text-[#d8d4c2]">
            Email akun mahasiswa
          </span>
          <input
            autoComplete="email"
            className="mt-2 w-full rounded-md border border-[#f2eeda]/15 bg-[#111111] px-4 py-3 text-sm normal-case text-[#f2eeda] outline-none transition-colors placeholder:text-[#77756d] focus:border-[#ee6436]"
            disabled={loading || value.length >= MAX_PROJECT_COLLABORATORS}
            maxLength={254}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="nama@kampus.ac.id"
            required
            type="email"
            value={email}
          />
        </label>
        <button
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-end border border-[#ee6436]/50 px-4 text-[10px] tracking-[0.1em] text-[#ff936d] transition-colors hover:bg-[#ee6436] hover:text-[#141414] disabled:cursor-not-allowed disabled:opacity-50"
          disabled={
            loading ||
            value.length >= MAX_PROJECT_COLLABORATORS ||
            !email.trim()
          }
          type="submit"
        >
          {loading ? (
            <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
          ) : (
            <UserPlus aria-hidden="true" className="h-4 w-4" />
          )}
          {loading ? "MENCARI..." : "TAMBAHKAN"}
        </button>
      </form>

      <p className="mt-2 text-xs normal-case leading-5 text-[#8c8a7f]">
        Collaborator harus memiliki akun mahasiswa. Maksimal{" "}
        {MAX_PROJECT_COLLABORATORS} anggota tambahan.
      </p>

      {errorMessage && (
        <p
          className="mt-3 text-sm normal-case text-red-300"
          role="alert"
        >
          {errorMessage}
        </p>
      )}

      {value.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {value.map((collaborator) => (
            <li
              className="inline-flex items-center gap-2 border border-white/15 bg-white/5 px-3 py-2 text-xs normal-case text-[#d8d4c2]"
              key={collaborator.id}
            >
              {collaborator.name}
              <button
                aria-label={`Hapus ${collaborator.name} dari tim`}
                className="text-[#aaa79b] transition-colors hover:text-red-300"
                onClick={() => removeCollaborator(collaborator.id)}
                type="button"
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
