import Link from "next/link";
import { brand } from "@/config/brand";
import { categories } from "@/config/catalog";
import { NewsletterForm } from "./NewsletterForm";
import { FooterWordmark } from "./FooterWordmark";

export function Footer() {
  return (
    <footer data-nav="dark" className="bg-carbon text-bone">
      <div className="mx-auto max-w-[1800px] px-5 pb-8 pt-20 md:px-10 md:pt-28">
        <div className="grid gap-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-serif text-4xl italic leading-[1.05] md:text-5xl">
              Vestir es una forma
              <br /> de pensar en voz alta.
            </p>
            <NewsletterForm />
          </div>
          <FooterCol title="Tienda" className="md:col-span-2 md:col-start-7">
            {categories.map((c) => (
              <Link key={c.id} href={`/shop?c=${c.id}`} className="link-draw">
                {c.label}
              </Link>
            ))}
          </FooterCol>
          <FooterCol title="Ayuda" className="md:col-span-2">
            <Link href="/checkout" className="link-draw">Checkout</Link>
            <span>Envíos y cambios</span>
            <span>Guía de talles</span>
            <a href={`mailto:${brand.contact.email}`} className="link-draw">{brand.contact.email}</a>
          </FooterCol>
          <FooterCol title="Social" className="md:col-span-2">
            {brand.social.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className="link-draw">
                {s.label}
              </a>
            ))}
          </FooterCol>
        </div>

        <FooterWordmark text={brand.name} />

        <div className="label mt-6 flex flex-col gap-3 border-t border-bone/15 pt-6 text-bone/50 md:flex-row md:justify-between">
          <span>© {brand.name} · Demo de tienda — marca provisional</span>
          <span>{brand.contact.address}</span>
          <span>{brand.city} · {brand.season}</span>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, children, className }: { title: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <h3 className="label mb-5 text-bone/50">{title}</h3>
      <div className="flex flex-col items-start gap-2.5 text-sm">{children}</div>
    </div>
  );
}
