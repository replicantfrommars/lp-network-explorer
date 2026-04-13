import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth, unauthorizedResponse } from "@/lib/auth-guard";
import { transformToGraphData } from "@/lib/graph-utils";

export async function GET() {
  const session = await requireAuth();
  if (!session) return unauthorizedResponse();

  const entities = await prisma.entity.findMany({
    include: {
      outgoingRelationships: true,
      incomingRelationships: true,
    },
  });

  const graphData = transformToGraphData(entities);

  return NextResponse.json(graphData);
}
