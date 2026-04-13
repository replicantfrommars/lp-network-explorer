import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  requireAuth,
  requireAdmin,
  unauthorizedResponse,
  forbiddenResponse,
} from "@/lib/auth-guard";
import { relationshipSchema } from "@/lib/validations";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireAuth();
  if (!session) return unauthorizedResponse();

  const { id } = await params;

  const relationship = await prisma.relationship.findUnique({
    where: { id },
    include: {
      fromEntity: { select: { id: true, name: true, type: true } },
      toEntity: { select: { id: true, name: true, type: true } },
    },
  });

  if (!relationship) {
    return NextResponse.json(
      { error: "Relationship not found" },
      { status: 404 }
    );
  }

  return NextResponse.json(relationship);
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireAuth();
  if (!session) return unauthorizedResponse();

  const admin = await requireAdmin();
  if (!admin) return forbiddenResponse();

  const { id } = await params;

  const existing = await prisma.relationship.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json(
      { error: "Relationship not found" },
      { status: 404 }
    );
  }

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

  try {
    const relationship = await prisma.relationship.update({
      where: { id },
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

    return NextResponse.json(relationship);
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

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireAuth();
  if (!session) return unauthorizedResponse();

  const admin = await requireAdmin();
  if (!admin) return forbiddenResponse();

  const { id } = await params;

  const existing = await prisma.relationship.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json(
      { error: "Relationship not found" },
      { status: 404 }
    );
  }

  await prisma.relationship.delete({ where: { id } });

  return NextResponse.json({ message: "Relationship deleted" });
}
