"use client";
import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

/** Demo newsletter: validates locally, stores nothing remotely. */
export function NewsletterForm() {
  const [done, setDone] = useState(false);
  return (
    <form
      className="mt-10 max-w-md"
      onSubmit={(e) => {
        e.preventDefault();
        setDone(true);
      }}
    >
      <label htmlFor="nl-email" className="label text-bone/50">
        Newsletter — lanzamientos y preventas
      </label>
      <div className="mt-3 flex items-center border-b border-bone/30 focus-within:border-bone">
        <input
          id="nl-email"
          type="email"
          required
          autoComplete="email"
          placeholder="tu@email.com"
          className="w-full bg-transparent py-3 text-sm outline-none placeholder:text-bone/35"
          disabled={done}
        />
        <button type="submit" aria-label="Suscribirme" className="p-2" disabled={done}>
          {done ? <Check size={18} strokeWidth={1.4} /> : <ArrowRight size={18} strokeWidth={1.4} />}
        </button>
      </div>
      <p className="label mt-3 h-4 text-bone/50" aria-live="polite">
        {done ? "Listo. Te escribimos con el próximo drop (demo)." : ""}
      </p>
    </form>
  );
}
