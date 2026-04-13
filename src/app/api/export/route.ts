import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, forbiddenResponse } from "@/lib/auth-guard";

export async function GET() {
  const session = await requireAdmin();
  if (!session) return forbiddenResponse();

  const entities = await prisma.entity.findMany({
    orderBy: { createdAt: "asc" },
  });

  const relationships = await prisma.relationship.findMany({
    include: {
      fromEntity: { select: { name: true } },
      toEntity: { select: { name: true } },
    },
    orderBy: { createdAt: "asc" },
  });

  const exportData = {
    entities: entities.map((e) => ({
      id: e.id,
      name: e.name,
      type: e.type,
      description: e.description,
      properties: e.properties ? JSON.parse(e.properties) : null,
    })),
    relationships: relationships.map((r) => ({
      id: r.id,
      fromEntityId: r.fromEntityId,
      toEntityId: r.toEntityId,
      fromEntityName: r.fromEntity.name,
      toEntityName: r.toEntity.name,
      type: r.type,
      properties: r.properties ? JSON.parse(r.properties) : null,
    })),
    exportedAt: new Date().toISOString(),
  };

  return new NextResponse(JSON.stringify(exportData, null, 2), {
    headers: {
      "Content-Type": "application/json",
      "Content-Disposition": 'attachment; filename="network-export.json"',
    },
  });
}
