import Image from "next/image";

const ctaImages = [
  "cta_img_01.jpg",
  "cta_img_02.jpg",
  "cta_img_03.jpg",
  "cta_img_04.jpg",
  "cta_img_05.jpg",
  "cta_img_06.jpg",
];

export default function ContactSection() {
  return (
    <section className="relative flex min-h-[1350px] flex-col justify-between px-6 py-16 max-[1000px]:min-h-[900px] max-[600px]:min-h-[760px] max-[600px]:p-4">
      <div className="sticky top-1/5 z-[2] mx-auto my-40 flex flex-col items-center text-center max-[600px]:my-36">
        <Image
          alt="Identitas Hall of Legacy"
          className="h-[150px] w-[150px] object-contain animate-[home-slow-turn_25s_linear_infinite] motion-reduce:animate-none max-[600px]:h-[110px] max-[600px]:w-[110px]"
          height={150}
          src="/index/logo_cta.png"
          width={150}
        />
        <p className="my-6 mb-12 w-[min(100%,540px)] p-4 text-[clamp(1.05rem,1.15vw,1.35rem)] leading-[1.15] normal-case [font-family:Host_Grotesk,sans-serif]">
          Punya karya, riset, atau proyek yang layak dikenal? Ceritakan
          perjalanan dan kontribusinya bersama komunitas Teknik Informatika.
        </p>
        <a
          className="relative inline-flex min-h-[60px] min-w-[200px] cursor-pointer items-center justify-center border border-[#262626] bg-[#141414] px-8 text-[0.75rem] tracking-[0.12em] text-[#8c8a7f] transition-colors duration-300 hover:border-[#8c8a7f] hover:text-[#f2eeda]"
          href="/kolaborasi"
        >
          <span
            aria-hidden="true"
            className="before:absolute before:right-[-1px] before:bottom-1/4 before:h-5 before:w-px before:bg-[#f2eeda] before:content-[''] before:transition-transform after:absolute after:top-1/4 after:left-[-1px] after:h-5 after:w-px after:bg-[#f2eeda] after:content-[''] after:transition-transform"
          />
          Ajukan Karya
        </a>
      </div>
      <div       className="pointer-events-none absolute inset-0 grid grid-cols-2 gap-x-6 gap-y-3 px-6 max-[600px]:gap-3 max-[600px]:px-1 [&>div:nth-child(even)]:mt-[40%]">
        {ctaImages.map((image, index) => (
          <div
            className="relative h-[360px] overflow-hidden rounded-xl [clip-path:polygon(2rem_0,calc(100%_-_2rem)_0,100%_2rem,100%_calc(100%_-_2rem),calc(100%_-_2rem)_100%,2rem_100%,0_calc(100%_-_2rem),0_2rem)] max-[1000px]:h-[220px] max-[1000px]:[clip-path:none] max-[600px]:h-[155px] max-[600px]:rounded-lg"
            key={image}
          >
            <Image
              alt=""
              className="object-cover animate-[home-image-arrive_700ms_ease_both] motion-reduce:animate-none"
              fill
              loading="lazy"
              sizes="(max-width: 700px) 100vw, 50vw"
              src={`/index/${image}`}
              style={{ animationDelay: `${index * 80}ms` }}
            />
          </div>
        ))}
      </div>
    </section>
  );
}
