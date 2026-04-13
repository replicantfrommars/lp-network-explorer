"use client";

import { ENTITY_TYPE_COLORS } from "@/lib/constants";

export function GraphLegend() {
  return (
    <div className="absolute bottom-3 left-3 rounded-2xl bg-background/60 backdrop-blur-xl backdrop-saturate-150 border border-border/40 shadow-lg shadow-black/5 px-4 py-3 z-10">
      <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground mb-2">
        Entity Types
      </p>
      <div className="flex flex-col gap-1.5">
        {Object.entries(ENTITY_TYPE_COLORS).map(([type, color]) => (
          <div key={type} className="flex items-center gap-2.5">
            <span
              className="inline-block size-2.5 rounded-full shrink-0 ring-2 ring-white/20"
              style={{ backgroundColor: color }}
            />
            <span className="text-xs capitalize text-foreground/80">{type}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
