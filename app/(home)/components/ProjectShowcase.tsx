import Image from "next/image";
import Link from "next/link";

const missions = [
  {
    title: "The People's Choice",
    type: "Apresiasi komunitas",
    image: "highlight_img_01.jpg",
  },
  {
    title: "Best UI/UX",
    type: "Pengalaman & craftsmanship",
    image: "highlight_img_02.jpg",
  },
  {
    title: "Production-Ready Award",
    type: "Produk yang memberi dampak",
    image: "highlight_img_03.jpg",
  },
  {
    title: "Most Complex Architecture",
    type: "Rekayasa sistem mendalam",
    image: "highlight_img_04.jpg",
  },
  {
    title: "The Pioneer",
    type: "Terobosan teknologi",
    image: "highlight_img_05.jpg",
  },
];

export default function ProjectShowcase() {
  return (
    <>
      <section className="grid place-items-center px-6 pt-12 pb-6 text-center max-[600px]:pt-8 max-[600px]:pb-4">
        <h2
          className="translate-y-7 text-[clamp(3rem,9vw,8rem)] font-medium uppercase leading-[0.95] tracking-[-0.03em] font-[SCHABO,sans-serif] opacity-0 transition-[transform,opacity] duration-700 [&.is-visible]:translate-y-0 [&.is-visible]:opacity-100"
          data-reveal
        >
          Award
          <br />
          Nominations
        </h2>
      </section>
      <section
        aria-label="Kategori nominasi Hall of Legacy"
        className="mx-auto grid w-[calc(100%-3rem)] max-w-7xl grid-cols-3 gap-6 pt-4 pb-24 max-[600px]:w-[calc(100%-2rem)] max-[600px]:grid-cols-1 max-[600px]:gap-4 max-[600px]:pt-2 max-[600px]:pb-16"
      >
        {missions.map((mission, index) => (
          <Link
            className="group flex flex-col items-center gap-6 rounded-lg bg-[#f2eeda] px-6 py-12 text-center text-[#141414] transition-transform duration-300 hover:-translate-y-2 max-[600px]:gap-4 max-[600px]:px-4 max-[600px]:py-8"
            href="/hall-of-legacy"
            key={mission.title}
          >
            <p>{String(index + 1).padStart(2, "0")} / 05</p>
            <h3 className="text-[clamp(1.25rem,2.5vw,2.1rem)] font-medium uppercase leading-[0.98] font-[SCHABO,sans-serif]">
              {mission.title}
            </h3>
            <div className="relative aspect-5/3 w-full overflow-hidden rounded-lg">
              <Image
                alt={`${mission.title} mission landscape`}
                className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                fill
                loading="lazy"
                sizes="(max-width: 600px) 100vw, 33vw"
                src={`/index/${mission.image}`}
              />
            </div>
            <p>[ {mission.type} ]</p>
          </Link>
        ))}
      </section>
    </>
  );
}
