import type { ProjectSupervisorOption } from "@/lib/projects/client";

type ProjectSupervisorPickerProps = {
  className?: string;
  currentSupervisorId?: string | null;
  currentSupervisorName?: string | null;
  disabled?: boolean;
  supervisors: ProjectSupervisorOption[];
};

export default function ProjectSupervisorPicker({
  className,
  currentSupervisorId,
  currentSupervisorName,
  disabled,
  supervisors,
}: ProjectSupervisorPickerProps) {
  const currentIsListed = supervisors.some(
    (supervisor) => supervisor.id === currentSupervisorId,
  );

  return (
    <select
      className={className}
      defaultValue={currentSupervisorId ?? ""}
      disabled={disabled}
      name="supervisorId"
    >
      <option value="">
        {supervisors.length === 0 && !currentSupervisorId
          ? "Belum ada supervisor tersedia"
          : "Tanpa dosen pembimbing"}
      </option>
      {currentSupervisorId && !currentIsListed && currentSupervisorName && (
        <option value={currentSupervisorId}>
          {currentSupervisorName} (tidak aktif)
        </option>
      )}
      {supervisors.map((supervisor) => (
        <option key={supervisor.id} value={supervisor.id}>
          {supervisor.name}
          {supervisor.nidn ? ` — NIDN ${supervisor.nidn}` : ""}
        </option>
      ))}
    </select>
  );
}
