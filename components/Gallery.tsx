"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Arrow, Icon } from "@/components/ui";

type Album = { id: string; title: string; images: string[] };
type GalleryText = { allPhotos: string; close: string; previous: string; next: string };

// Gallery: album chunein, tasveer par click karein to bari ho jati hai.
// Bari tasveer mein: teer (arrow) buttons ya keyboard ke teer se aage peeche, Esc se band.
// rtl = Urdu safha: wahan "aage" ka matlab baen (left) taraf hai.
export default function Gallery({ albums, text, rtl }: { albums: Album[]; text: GalleryText; rtl: boolean }) {
  const [active, setActive] = useState("all");
  const [open, setOpen] = useState<number | null>(null);

  const list =
    active === "all"
      ? Array.from(new Set(albums.flatMap((a) => a.images)))
      : albums.find((a) => a.id === active)?.images ?? [];

  // Har tasveer ka alt text: uske album ka naam
  const albumOf = (name: string) => albums.find((a) => a.images.includes(name))?.title ?? "";

  const next = () => setOpen((i) => (i === null ? i : (i + 1) % list.length));
  const prev = () => setOpen((i) => (i === null ? i : (i - 1 + list.length) % list.length));

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      // Angrezi: daen (right) wala teer = agli tasveer. Urdu: baen (left) wala teer = agli tasveer.
      const forward = rtl ? "ArrowLeft" : "ArrowRight";
      const back = rtl ? "ArrowRight" : "ArrowLeft";
      if (e.key === forward) setOpen((i) => (i === null ? i : (i + 1) % list.length));
      if (e.key === back) setOpen((i) => (i === null ? i : (i - 1 + list.length) % list.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, list.length, rtl]);

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2">
        {[{ id: "all", title: text.allPhotos }, ...albums].map((a) => (
          <button
            key={a.id}
            type="button"
            aria-pressed={active === a.id}
            onClick={() => setActive(a.id)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition ${
              active === a.id ? "bg-brand-700 text-white" : "bg-white text-brand-900 ring-1 ring-brand-200 hover:bg-brand-50"
            }`}
          >
            {a.title}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
        {list.map((name, i) => (
          <button
            key={name}
            type="button"
            onClick={() => setOpen(i)}
            className="group relative block aspect-[4/3] overflow-hidden rounded-xl bg-brand-100 ring-1 ring-brand-200"
          >
            <Image
              src={`/images/${name}.jpg`}
              alt={albumOf(name)}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover transition duration-300 group-hover:scale-105"
            />
          </button>
        ))}
      </div>

      {open !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={albumOf(list[open])}
          className="on-dark fixed inset-0 z-[100] grid place-items-center bg-black/90 p-4"
          onClick={() => setOpen(null)}
        >
          <Image
            src={`/images/${list[open]}.jpg`}
            alt={albumOf(list[open])}
            width={1600}
            height={1067}
            sizes="100vw"
            className="max-h-[85vh] w-auto rounded-lg object-contain"
          />
          <button type="button" className="absolute end-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20" aria-label={text.close}>
            <Icon name="close" />
          </button>
          {list.length > 1 && (
            <>
              {/* Pichli tasveer ka button shuru (start) mein, agli ka aakhir (end) mein */}
              <button
                type="button"
                aria-label={text.previous}
                onClick={(e) => {
                  e.stopPropagation();
                  prev();
                }}
                className="absolute start-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <Arrow back className="h-6 w-6" />
              </button>
              <button
                type="button"
                aria-label={text.next}
                onClick={(e) => {
                  e.stopPropagation();
                  next();
                }}
                className="absolute end-3 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <Arrow className="h-6 w-6" />
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
