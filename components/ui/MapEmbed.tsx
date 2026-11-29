"use client";

import { useState } from "react";

/** Click-to-load map so Google's iframe (and its cookies/JS) never load unless the visitor asks. */
export function MapEmbed({ query, title }: { query: string; title: string }) {
  const [load, setLoad] = useState(false);
  const q = encodeURIComponent(query);
  return (
    <div className="panel relative overflow-hidden p-1">
      {load ? (
        <iframe title={title} src={`https://www.google.com/maps?q=${q}&output=embed`} className="block h-[360px] w-full sm:h-[420px]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
      ) : (
        <div className="pixel-grid-bg grid h-[260px] place-items-center p-6 text-center sm:h-[320px]">
          <div>
            <p className="font-pixel text-2xl font-bold">{title.replace("Map: ", "")}</p>
            <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
              <button type="button" className="btn btn-primary" onClick={() => setLoad(true)}>
                Show map
              </button>
              <a className="btn btn-ghost" href={`https://www.google.com/maps/search/?api=1&query=${q}`} target="_blank" rel="noopener noreferrer">
                Open in Google Maps ↗
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
