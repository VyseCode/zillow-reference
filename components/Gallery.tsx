"use client";

import { useState } from "react";

export function Gallery({
  images,
  title,
}: {
  images: string[];
  title: string;
}) {
  const [active, setActive] = useState(0);
  const sources = images.length ? images : ["/homes/home-6.svg"];

  return (
    <div>
      <div
        className="h-64 w-full rounded-xl bg-cover bg-center sm:h-96"
        style={{ backgroundImage: `url(${sources[active] ?? sources[0]})` }}
        role="img"
        aria-label={`Photo ${active + 1} of ${sources.length}: ${title}`}
      />
      {sources.length > 1 && (
        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {sources.map((source, index) => (
            <button
              key={`${source}-${index}`}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`View photo ${index + 1}`}
              aria-pressed={active === index}
              className={`h-16 w-24 shrink-0 rounded-lg bg-cover bg-center ring-2 transition focus:outline-none ${
                active === index
                  ? "ring-[#2563a8]"
                  : "ring-transparent hover:ring-[#cbd5e1]"
              }`}
              style={{ backgroundImage: `url(${source})` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
