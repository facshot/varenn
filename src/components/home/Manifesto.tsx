import { brand } from "@/config/brand";
import { content } from "@/config/content";
import { RevealText, Reveal } from "../ui/Reveal";

export function Manifesto() {
  const m = content.manifesto;
  const strip = `${brand.tagline} — ${brand.studio} — ${brand.season} — `;
  return (
    <section id="studio" data-nav="light" className="bg-bone" aria-labelledby="manifesto-title">
      <div className="overflow-hidden border-y border-line py-4" aria-hidden>
        <div className="flex w-max" style={{ animation: "marquee 38s linear infinite" }}>
          {Array.from({ length: 2 }).map((_, k) => (
            <span key={k} className="label whitespace-nowrap pr-4 text-ink-soft">
              {strip.repeat(6)}
            </span>
          ))}
        </div>
      </div>
      <div className="mx-auto grid max-w-[1800px] gap-10 px-5 py-24 md:grid-cols-12 md:px-10 md:py-40">
        <p className="label text-ink-soft md:col-span-3">{m.kicker}</p>
        <div className="md:col-span-8 md:col-start-5">
          <h2 id="manifesto-title" className="sr-only">Manifiesto {brand.name}</h2>
          <RevealText
            as="p"
            text={m.text}
            stagger={0.025}
            className="text-[1.9rem] font-medium leading-[1.08] tracking-[-0.035em] md:text-[3.6rem]"
          />
          <Reveal className="mt-16 grid grid-cols-2 gap-px border-t border-carbon md:grid-cols-4">
            {m.stats.map((s) => (
              <div key={s.k} className="pt-4">
                <p className="label text-ink-soft">{s.k}</p>
                <p className="mt-2 text-2xl font-medium tracking-[-0.03em]">{s.v}</p>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
