import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  requireAuth,
  requireAdmin,
  unauthorizedResponse,
  forbiddenResponse,
} from "@/lib/auth-guard";
import { entitySchema } from "@/lib/validations";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await requireAuth();
  if (!session) return unauthorizedResponse();

  const { id } = await params;

  const entity = await prisma.entity.findUnique({
    where: { id },
    include: {
      outgoingRelationships: {
        include: {
          toEntity: true,
          fromEntity: true,
        },
      },
      incomingRelationships: {
        include: {
          toEntity: true,
          fromEntity: true,
        },
      },
    },
  });

  if (!entity) {
    return NextResponse.json({ error: "Entity not found" }, { status: 404 });
  }

  return NextResponse.json(entity);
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

  const existing = await prisma.entity.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Entity not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const result = entitySchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: "Validation failed", details: result.error.flatten() },
      { status: 400 }
    );
  }

  const entity = await prisma.entity.update({
    where: { id },
    data: {
      name: result.data.name,
      type: result.data.type,
      description: result.data.description ?? null,
      properties: result.data.properties
        ? JSON.stringify(result.data.properties)
        : null,
    },
  });

  return NextResponse.json(entity);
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

  const existing = await prisma.entity.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Entity not found" }, { status: 404 });
  }

  await prisma.entity.delete({ where: { id } });

  return NextResponse.json({ message: "Entity deleted" });
}
