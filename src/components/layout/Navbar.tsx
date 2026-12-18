"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { brand, nav } from "@/config/brand";
import { cartCount, useCart } from "@/store/cart";
import { useFavorites } from "@/store/favorites";
import { useUi } from "@/store/ui";
import { useHydrated } from "@/hooks/useMedia";
import { cn } from "@/lib/format";

type Theme = "light" | "dark";

/**
 * Header that reads the section underneath it (`data-nav="dark" | "light"`)
 * to keep contrast, compacts after the hero and hides while scrolling down.
 */
export function Navbar() {
  const pathname = usePathname();
  const [theme, setTheme] = useState<Theme>("light");
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const count = useCart(cartCount);
  const openCart = useCart((s) => s.setOpen);
  const favs = useFavorites((s) => s.slugs.length);
  const { menuOpen, setMenu } = useUi();
  const hydrated = useHydrated();

  useEffect(() => {
    let lastY = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled(y > 24);
      setHidden(y > 480 && y > lastY + 2 && !useUi.getState().menuOpen);
      if (y < lastY - 2) setHidden(false);
      lastY = y;
      const probe = 30;
      let t: Theme = "light";
      document.querySelectorAll<HTMLElement>("[data-nav]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= probe && r.bottom > probe) t = el.dataset.nav === "dark" ? "dark" : "light";
      });
      setTheme(t);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [pathname]);

  useEffect(() => setMenu(false), [pathname, setMenu]);

  const dark = theme === "dark" && !menuOpen;
  const solid = scrolled && !dark && !menuOpen;

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-[transform,background-color,color,padding] duration-500 ease-[var(--ease-out-expo)]",
          hidden ? "-translate-y-full" : "translate-y-0",
          dark ? "text-bone" : "text-carbon",
          solid ? "bg-bone/85 backdrop-blur-md" : "bg-transparent",
          scrolled ? "py-3" : "py-5 md:py-7",
        )}
      >
        <div className="mx-auto flex max-w-[1800px] items-center justify-between gap-6 px-5 md:px-10">
          <nav aria-label="Principal" className="hidden flex-1 items-center gap-7 lg:flex">
            {nav.map((n) => (
              <Link key={n.href} href={n.href} className="label link-draw py-1">
                {n.label}
              </Link>
            ))}
          </nav>

          <button
            className="-ml-2 p-2 lg:hidden"
            onClick={() => setMenu(!menuOpen)}
            aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            {menuOpen ? <X size={20} strokeWidth={1.4} /> : <Menu size={20} strokeWidth={1.4} />}
          </button>

          <Link
            href="/"
            aria-label={`${brand.name}, inicio`}
            className={cn(
              "font-sans font-medium tracking-[0.42em] transition-[font-size] duration-500 lg:absolute lg:left-1/2 lg:-translate-x-1/2",
              scrolled ? "text-[15px]" : "text-[17px] md:text-[19px]",
            )}
          >
            {brand.name}
          </Link>

          <div className="flex flex-1 items-center justify-end lg:flex-1 gap-1 md:gap-3">
            <Link href="/shop" className="hidden p-2 lg:block" aria-label="Buscar en la colección">
              <Search size={18} strokeWidth={1.4} />
            </Link>
            <Link href="/shop?fav=1" className="relative p-2" aria-label={`Favoritos (${hydrated ? favs : 0})`}>
              <Heart size={18} strokeWidth={1.4} />
              {hydrated && favs > 0 && <span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-current" />}
            </Link>
            <button
              onClick={() => openCart(true)}
              className="relative flex items-center gap-2 p-2"
              aria-label={`Abrir carrito (${hydrated ? count : 0} artículos)`}
              data-testid="cart-button"
            >
              <ShoppingBag size={18} strokeWidth={1.4} />
              <span className="label hidden min-w-[2ch] md:inline" data-testid="cart-count">
                {hydrated ? String(count).padStart(2, "0") : "00"}
              </span>
              {hydrated && count > 0 && (
                <span className="label absolute -right-0.5 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-current px-1 text-[9px] md:hidden">
                  <span className={dark ? "text-carbon" : "text-bone"}>{count}</span>
                </span>
              )}
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={menuOpen} onClose={() => setMenu(false)} />
    </>
  );
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open, onClose]);

  const links = [...nav, { label: "Checkout", href: "/checkout" }];
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-menu"
          className="fixed inset-0 z-40 flex flex-col bg-bone px-5 pb-8 pt-24 md:px-10 lg:hidden"
          initial={{ clipPath: "inset(0 0 100% 0)" }}
          animate={{ clipPath: "inset(0 0 0% 0)" }}
          exit={{ clipPath: "inset(0 0 100% 0)" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <nav aria-label="Menú móvil" className="flex flex-1 flex-col gap-1">
            {links.map((l, i) => (
              <motion.div
                key={l.href}
                className="overflow-hidden border-b border-line"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.18 + i * 0.06, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              >
                <Link href={l.href} onClick={onClose} className="flex items-baseline justify-between py-4">
                  <span className="text-[2.6rem] font-medium leading-none tracking-[-0.04em]">{l.label}</span>
                  <span className="label text-ink-soft">0{i + 1}</span>
                </Link>
              </motion.div>
            ))}
          </nav>
          <motion.div
            className="label flex justify-between text-ink-soft"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <span>{brand.studio}</span>
            <span>{brand.season}</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
