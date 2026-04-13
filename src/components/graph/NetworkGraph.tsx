"use client";

import { useRef, useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { useTheme } from "next-themes";
import type { GraphData, GraphNode } from "@/types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ForceGraph2D = dynamic(() => import("react-force-graph-2d") as any, {
  ssr: false,
// eslint-disable-next-line @typescript-eslint/no-explicit-any
}) as any;

interface NetworkGraphProps {
  data: GraphData;
  onNodeClick?: (node: GraphNode) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  graphRef?: React.MutableRefObject<any>;
}

export function NetworkGraph({ data, onNodeClick, graphRef: externalRef }: NetworkGraphProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const internalRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const { resolvedTheme } = useTheme();

  const fgRef = externalRef || internalRef;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({ width, height });
      }
    });

    observer.observe(container);
    setDimensions({
      width: container.clientWidth,
      height: container.clientHeight,
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (fgRef.current?.zoomToFit) {
        fgRef.current.zoomToFit(400);
      }
    }, 500);
    return () => clearTimeout(timeout);
  }, [data, fgRef]);

  const handleNodeClick = useCallback(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (node: any) => {
      if (onNodeClick && node.id) {
        onNodeClick(node as GraphNode);
      }
    },
    [onNodeClick]
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const nodeCanvasObject = useCallback((node: any, ctx: CanvasRenderingContext2D) => {
    const x = node.x || 0;
    const y = node.y || 0;
    const size = Math.sqrt(node.val || 1) * 4;
    const color = node.color || "#6b7280";
    const label = node.name || "";

    // Soft glow
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = size * 1.5;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();

    // Crisp border
    ctx.beginPath();
    ctx.arc(x, y, size, 0, 2 * Math.PI);
    ctx.strokeStyle = "rgba(255,255,255,0.25)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Label
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillStyle = resolvedTheme === "dark" ? "rgba(200,200,210,0.9)" : "rgba(30,30,40,0.85)";
    ctx.font = "500 3.5px -apple-system, Inter, sans-serif";
    ctx.fillText(label, x, y + size + 2.5);
  }, [resolvedTheme]);

  return (
    <div ref={containerRef} className="w-full h-full">
      {typeof window !== "undefined" && (
        <ForceGraph2D
          ref={fgRef}
          graphData={data}
          width={dimensions.width}
          height={dimensions.height}
          nodeLabel={(node: { name?: string; type?: string }) =>
            `${node.name || "Unknown"} (${node.type || "unknown"})`
          }
          nodeColor={(node: { color?: string }) => node.color || "#6b7280"}
          nodeVal={(node: { val?: number }) => node.val || 1}
          nodeCanvasObject={nodeCanvasObject}
          linkDirectionalArrowLength={6}
          linkDirectionalArrowRelPos={1}
          linkLabel={(link: { label?: string }) => link.label || ""}
          linkColor={() => "#999"}
          onNodeClick={handleNodeClick}
          cooldownTicks={100}
        />
      )}
    </div>
  );
}
