const stats = [
  ["Ruang Koleksi", "Vault"],
  ["Peta Teknologi", "Radar"],
  ["Apresiasi Karya", "Vote"],
  ["Jejak Generasi", "Legacy"],
] as const;

export default function Introduction() {
  return (
    <section className="mx-auto w-full max-w-[2000px] p-6 max-[600px]:p-4">
      <div className="mb-20 grid grid-cols-4 gap-6 max-[1000px]:grid-cols-2 max-[600px]:mb-16 max-[600px]:grid-cols-1 max-[600px]:gap-3">
        {stats.map(([label, value]) => (
          <div
            className="flex min-h-37.5 flex-col justify-between rounded-lg border border-[#f2eeda]/15 bg-[#262626] p-6 max-[600px]:min-h-31.25"
            key={label}
          >
            <p className="relative pl-4 before:absolute before:left-0 before:top-1/2 before:h-[0.45rem] before:w-[0.45rem] before:-translate-y-1/2 before:rounded-full before:bg-[#ee6436] before:content-['']">
              {label}
            </p>
            <h2 className="text-[clamp(3rem,5vw,5rem)] font-medium uppercase leading-[0.88] font-[SCHABO,sans-serif]">
              {value}
            </h2>
          </div>
        ))}
      </div>
      <h2
        className="mb-10 w-[55%] translate-y-7 text-[clamp(4rem,9vw,9rem)] font-medium uppercase leading-[0.88] font-[SCHABO,sans-serif] opacity-0 transition-[transform,opacity] duration-700 [&.is-visible]:translate-y-0 [&.is-visible]:opacity-100 max-[1000px]:w-3/4 max-[600px]:mb-10 max-[600px]:w-full max-[600px]:text-6xl"
        data-reveal
      >
        Setiap karya meninggalkan jejak
      </h2>
      <div className="flex justify-end pb-8 max-[600px]:pb-4">
        <p
          className="w-[min(70%,900px)] translate-y-7 text-[clamp(1.6rem,3vw,3rem)] leading-[1.1] text-[#8c8a7f] opacity-0 transition-[transform,opacity] duration-700 [&.is-visible]:translate-y-0 [&.is-visible]:opacity-100 max-[1000px]:w-full max-[600px]:text-[1.65rem]"
          data-reveal
        >
          Dari proyek mata kuliah, riset, dan lomba hingga tugas akhir serta
          side project, setiap karya menyimpan cerita tentang proses belajar.
          Hall of Legacy merangkumnya agar teknologi dan inspirasi dapat
          diteruskan ke generasi berikutnya.
        </p>
      </div>
    </section>
  );
}
