"use client";

import { useEffect, useState, type KeyboardEvent } from "react";
import { LoaderCircle, UserPlus, X } from "lucide-react";
import {
  searchProjectCollaborators,
  type ProjectCollaborator,
} from "@/lib/projects/client";
import { MAX_PROJECT_COLLABORATORS } from "@/lib/projects/shared/options";

export default function ProjectCollaboratorPicker({
  value,
  onChange,
  invitedEmails,
  onInvitedEmailsChange,
}: {
  value: ProjectCollaborator[];
  onChange: (collaborators: ProjectCollaborator[]) => void;
  invitedEmails: string[];
  onInvitedEmailsChange: (emails: string[]) => void;
}) {
  const [email, setEmail] = useState("");
  const [pickerError, setPickerError] = useState<string | null>(null);
  const [searchResult, setSearchResult] = useState<{
    query: string;
    collaborators: ProjectCollaborator[];
    error: string | null;
  } | null>(null);
  const [searchingQuery, setSearchingQuery] = useState<string | null>(null);

  useEffect(() => {
    const query = email.trim();
    if (query.length < 2) return;

    const controller = new AbortController();
    const debounce = window.setTimeout(() => {
      setSearchingQuery(query);
      void searchProjectCollaborators(query, controller.signal)
        .then((collaborators) =>
          setSearchResult({ query, collaborators, error: null }),
        )
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          setSearchResult({
            query,
            collaborators: [],
            error:
              error instanceof Error
                ? error.message
                : "Gagal mencari akun collaborator.",
          });
        })
        .finally(() => {
          if (!controller.signal.aborted) {
            setSearchingQuery((current) =>
              current === query ? null : current,
            );
          }
        });
    }, 250);

    return () => {
      window.clearTimeout(debounce);
      controller.abort();
    };
  }, [email]);

  const query = email.trim();
  const currentSearchResult =
    searchResult?.query === query ? searchResult : null;
  const suggestions = currentSearchResult?.collaborators ?? [];
  const errorMessage = currentSearchResult?.error ?? null;
  const searching = searchingQuery === query;
  const selectedCount = value.length + invitedEmails.length;
  const validInviteEmail =
    query.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(query);

  function addCollaborator(collaborator: ProjectCollaborator) {
    setPickerError(null);
    if (value.some((member) => member.id === collaborator.id)) {
      return;
    }
    if (selectedCount >= MAX_PROJECT_COLLABORATORS) {
      return;
    }

    onChange([...value, collaborator]);
    setEmail("");
  }

  function addInvitation() {
    setPickerError(null);
    if (!validInviteEmail) {
      setPickerError("Masukkan alamat email yang valid untuk membuat undangan.");
      return;
    }
    if (
      value.some(
        (member) => member.email?.toLowerCase() === query.toLowerCase(),
      )
    ) {
      setPickerError("Email ini sudah tercatat sebagai collaborator proyek.");
      return;
    }
    if (
      invitedEmails.some(
        (invitedEmail) => invitedEmail.toLowerCase() === query.toLowerCase(),
      )
    ) {
      setPickerError("Undangan untuk email tersebut sudah ditambahkan.");
      return;
    }
    if (selectedCount >= MAX_PROJECT_COLLABORATORS) {
      setPickerError(
        `Maksimal ${MAX_PROJECT_COLLABORATORS} collaborator untuk satu proyek.`,
      );
      return;
    }

    onInvitedEmailsChange([...invitedEmails, query.toLowerCase()]);
    setEmail("");
  }

  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      const availableSuggestion = suggestions.find(
        (suggestion) => !value.some((member) => member.id === suggestion.id),
      );
      if (availableSuggestion) {
        addCollaborator(availableSuggestion);
      } else if (showNoResults && validInviteEmail) {
        addInvitation();
      }
    }
  }

  function removeCollaborator(id: string) {
    onChange(value.filter((collaborator) => collaborator.id !== id));
  }

  const showNoResults =
    query.length >= 2 &&
    !searching &&
    !errorMessage &&
    suggestions.length === 0;

  return (
    <div>
      <label className="block">
        <span className="text-[11px] tracking-[0.12em] text-[#d8d4c2]">
          Cari mahasiswa berdasarkan nama atau email
        </span>
        <span className="relative mt-2 block">
          <input
            autoComplete="off"
            className="w-full rounded-md border border-[#f2eeda]/15 bg-[#111111] px-4 py-3 pr-11 text-sm normal-case text-[#f2eeda] outline-none transition-colors placeholder:text-[#77756d] focus:border-[#ee6436]"
            disabled={selectedCount >= MAX_PROJECT_COLLABORATORS}
            maxLength={254}
            onChange={(event) => {
              setPickerError(null);
              setEmail(event.target.value);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Ketik nama atau email (mis. Gmail)"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={suggestions.length > 0}
            aria-controls="collaborator-suggestions"
            value={email}
          />
          {searching && (
            <LoaderCircle
              aria-hidden="true"
              className="absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-[#aaa79b]"
            />
          )}
        </span>
      </label>

      <p className="mt-2 text-xs normal-case leading-5 text-[#8c8a7f]">
        Pilih mahasiswa terdaftar dari saran, atau masukkan email valid yang
        belum terdaftar untuk mengundangnya. Maksimal{" "}
        {MAX_PROJECT_COLLABORATORS} anggota tambahan.
      </p>

      {suggestions.length > 0 && (
        <ul
          id="collaborator-suggestions"
          className="mt-2 divide-y divide-white/10 border border-white/15 bg-[#191919]"
          role="listbox"
          aria-label="Saran collaborator"
        >
          {suggestions.map((collaborator) => {
            const alreadyAdded = value.some(
              (member) => member.id === collaborator.id,
            );
            return (
              <li key={collaborator.id} role="option" aria-selected={alreadyAdded}>
                <button
                  className="flex w-full items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
                  disabled={
                    alreadyAdded || selectedCount >= MAX_PROJECT_COLLABORATORS
                  }
                  onClick={() => addCollaborator(collaborator)}
                  type="button"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-sm normal-case text-[#f2eeda]">
                      {collaborator.name}
                    </span>
                    {collaborator.email && (
                      <span className="mt-1 block truncate text-xs normal-case text-[#8c8a7f]">
                        {collaborator.email}
                      </span>
                    )}
                  </span>
                  <UserPlus
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-[#ff936d]"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {showNoResults && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border border-white/10 bg-white/5 px-4 py-3">
          <p className="text-sm normal-case text-[#aaa79b]" role="status">
            Belum ada akun yang cocok untuk “{query}”.
          </p>
          {validInviteEmail && (
            <button
              className="min-h-9 border border-[#ee6436]/50 px-3 text-[9px] tracking-[0.1em] text-[#ff936d] transition-colors hover:bg-[#ee6436] hover:text-[#141414] disabled:opacity-50"
              disabled={selectedCount >= MAX_PROJECT_COLLABORATORS}
              onClick={addInvitation}
              type="button"
            >
              TAMBAHKAN UNDANGAN
            </button>
          )}
        </div>
      )}

      {(errorMessage || pickerError) && (
        <p className="mt-3 text-sm normal-case text-red-300" role="alert">
          {pickerError ?? errorMessage}
        </p>
      )}

      {value.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-2">
          {value.map((collaborator) => (
            <li
              className="inline-flex items-center gap-2 border border-white/15 bg-white/5 px-3 py-2 text-xs normal-case text-[#d8d4c2]"
              key={collaborator.id}
            >
              <span>
                {collaborator.name}
                {collaborator.email && (
                  <span className="ml-1 text-[#8c8a7f]">
                    ({collaborator.email})
                  </span>
                )}
              </span>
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
      {invitedEmails.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 text-[9px] tracking-[0.12em] text-[#e2a66f]">
            UNDANGAN AKAN DIBUAT SAAT PROYEK DIKIRIM
          </p>
          <ul className="flex flex-wrap gap-2">
            {invitedEmails.map((invitedEmail) => (
              <li
                className="inline-flex items-center gap-2 border border-[#ee6436]/25 bg-[#ee6436]/5 px-3 py-2 text-xs normal-case text-[#d8d4c2]"
                key={invitedEmail}
              >
                {invitedEmail}
                <button
                  aria-label={`Hapus undangan untuk ${invitedEmail}`}
                  className="text-[#aaa79b] transition-colors hover:text-red-300"
                  onClick={() =>
                    onInvitedEmailsChange(
                      invitedEmails.filter(
                        (candidate) => candidate !== invitedEmail,
                      ),
                    )
                  }
                  type="button"
                >
                  <X aria-hidden="true" className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
