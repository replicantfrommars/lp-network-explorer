"use client";

import { Button } from "@/components/ui/button";
import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react";

interface GraphControlsProps {
  graphRef: React.MutableRefObject<unknown>;
}

export function GraphControls({ graphRef }: GraphControlsProps) {
  const handleZoomIn = () => {
    const fg = graphRef.current as {
      zoom?: (k: number, ms?: number) => void;
    } | null;
    if (fg && typeof (fg as Record<string, unknown>).zoom === "function") {
      const currentZoom = (fg as { zoom: () => number }).zoom();
      (fg as { zoom: (k: number, ms?: number) => void }).zoom(currentZoom * 1.5, 300);
    }
  };

  const handleZoomOut = () => {
    const fg = graphRef.current as {
      zoom?: (k: number, ms?: number) => void;
    } | null;
    if (fg && typeof (fg as Record<string, unknown>).zoom === "function") {
      const currentZoom = (fg as { zoom: () => number }).zoom();
      (fg as { zoom: (k: number, ms?: number) => void }).zoom(currentZoom / 1.5, 300);
    }
  };

  const handleReset = () => {
    const fg = graphRef.current as {
      zoomToFit?: (ms: number) => void;
    } | null;
    if (fg?.zoomToFit) {
      fg.zoomToFit(400);
    }
  };

  return (
    <div className="absolute top-3 right-3 flex flex-col gap-0.5 rounded-2xl bg-background/60 backdrop-blur-xl backdrop-saturate-150 border border-border/40 shadow-lg shadow-black/5 p-1 z-10">
      <Button variant="ghost" size="icon" onClick={handleZoomIn} title="Zoom In" className="rounded-xl">
        <ZoomIn className="size-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={handleZoomOut} title="Zoom Out" className="rounded-xl">
        <ZoomOut className="size-4" />
      </Button>
      <Button variant="ghost" size="icon" onClick={handleReset} title="Reset View" className="rounded-xl">
        <Maximize2 className="size-4" />
      </Button>
    </div>
  );
}
