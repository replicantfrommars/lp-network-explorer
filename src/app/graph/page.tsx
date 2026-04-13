"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { NetworkGraph } from "@/components/graph/NetworkGraph";
import { GraphControls } from "@/components/graph/GraphControls";
import { GraphLegend } from "@/components/graph/GraphLegend";
import { Loader2 } from "lucide-react";
import type { GraphData, GraphNode } from "@/types";

export default function GraphPage() {
  const router = useRouter();
  const { status } = useSession();
  const graphRef = useRef<unknown>(null);
  const [data, setData] = useState<GraphData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
      return;
    }

    if (status !== "authenticated") return;

    async function fetchGraph() {
      try {
        const res = await fetch("/api/graph");
        if (!res.ok) throw new Error("Failed to fetch graph data");
        const json: GraphData = await res.json();
        setData(json);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
      } finally {
        setLoading(false);
      }
    }

    fetchGraph();
  }, [status, router]);

  const handleNodeClick = (node: GraphNode) => {
    router.push(`/entities/${node.id}`);
  };

  if (loading || status === "loading") {
    return (
      <div className="h-[calc(100vh-3.5rem)] flex items-center justify-center">
        <Loader2 className="size-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-[calc(100vh-3.5rem)] flex items-center justify-center">
        <p className="text-destructive">{error}</p>
      </div>
    );
  }

  if (!data || (data.nodes.length === 0 && data.links.length === 0)) {
    return (
      <div className="h-[calc(100vh-3.5rem)] flex items-center justify-center">
        <p className="text-muted-foreground">No graph data available. Add some entities and relationships first.</p>
      </div>
    );
  }

  return (
    <div className="relative h-[calc(100vh-3.5rem)]">
      <NetworkGraph
        data={data}
        onNodeClick={handleNodeClick}
        graphRef={graphRef}
      />
      <GraphControls graphRef={graphRef} />
      <GraphLegend />
    </div>
  );
}
