import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  requireAuth,
  requireAdmin,
  unauthorizedResponse,
  forbiddenResponse,
} from "@/lib/auth-guard";
import { relationshipSchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  const session = await requireAuth();
  if (!session) return unauthorizedResponse();

  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type");
  const entityId = searchParams.get("entityId");

  const where: Record<string, unknown> = {};

  if (type) {
    where.type = type;
  }

  if (entityId) {
    where.OR = [{ fromEntityId: entityId }, { toEntityId: entityId }];
  }

  const relationships = await prisma.relationship.findMany({
    where,
    include: {
      fromEntity: { select: { id: true, name: true, type: true } },
      toEntity: { select: { id: true, name: true, type: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(relationships);
}

export async function POST(request: NextRequest) {
  const session = await requireAuth();
  if (!session) return unauthorizedResponse();

  const admin = await requireAdmin();
  if (!admin) return forbiddenResponse();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  const result = relationshipSchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: "Validation failed", details: result.error.flatten() },
      { status: 400 }
    );
  }

  const { fromEntityId, toEntityId, type, properties } = result.data;

  if (fromEntityId === toEntityId) {
    return NextResponse.json(
      { error: "A relationship cannot reference the same entity as both source and target" },
      { status: 400 }
    );
  }

  // Verify both entities exist
  const [fromEntity, toEntity] = await Promise.all([
    prisma.entity.findUnique({ where: { id: fromEntityId } }),
    prisma.entity.findUnique({ where: { id: toEntityId } }),
  ]);

  if (!fromEntity) {
    return NextResponse.json(
      { error: "Source entity not found" },
      { status: 404 }
    );
  }

  if (!toEntity) {
    return NextResponse.json(
      { error: "Target entity not found" },
      { status: 404 }
    );
  }

  try {
    const relationship = await prisma.relationship.create({
      data: {
        fromEntityId,
        toEntityId,
        type,
        properties: properties ? JSON.stringify(properties) : null,
      },
      include: {
        fromEntity: { select: { id: true, name: true, type: true } },
        toEntity: { select: { id: true, name: true, type: true } },
      },
    });

    return NextResponse.json(relationship, { status: 201 });
  } catch (error: unknown) {
    if (
      error instanceof Error &&
      error.message.includes("Unique constraint")
    ) {
      return NextResponse.json(
        { error: "A relationship of this type already exists between these entities" },
        { status: 409 }
      );
    }
    throw error;
  }
}
