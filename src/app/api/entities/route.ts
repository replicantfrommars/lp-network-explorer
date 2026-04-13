import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  requireAuth,
  requireAdmin,
  unauthorizedResponse,
  forbiddenResponse,
} from "@/lib/auth-guard";
import { entitySchema } from "@/lib/validations";

export async function GET(request: NextRequest) {
  const session = await requireAuth();
  if (!session) return unauthorizedResponse();

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") || "";
  const type = searchParams.get("type") || "";

  const where: Record<string, unknown> = {};

  if (search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
    ];
  }

  if (type) {
    where.type = type;
  }

  const entities = await prisma.entity.findMany({
    where,
    include: {
      _count: {
        select: {
          outgoingRelationships: true,
          incomingRelationships: true,
        },
      },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(entities);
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
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const result = entitySchema.safeParse(body);
  if (!result.success) {
    return NextResponse.json(
      { error: "Validation failed", details: result.error.flatten() },
      { status: 400 }
    );
  }

  const entity = await prisma.entity.create({
    data: {
      name: result.data.name,
      type: result.data.type,
      description: result.data.description ?? null,
      properties: result.data.properties
        ? JSON.stringify(result.data.properties)
        : null,
    },
  });

  return NextResponse.json(entity, { status: 201 });
}
