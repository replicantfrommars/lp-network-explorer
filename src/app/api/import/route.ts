import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, forbiddenResponse } from "@/lib/auth-guard";
import { importSchema } from "@/lib/validations";

export async function POST(request: Request) {
  const session = await requireAdmin();
  if (!session) return forbiddenResponse();

  try {
    const body = await request.json();
    const validated = importSchema.parse(body);

    let entitiesCreated = 0;
    let relationshipsCreated = 0;

    // Create entities (skip if already exists by name)
    const entityMap = new Map<string, string>(); // name -> id

    for (const entityData of validated.entities) {
      const existing = await prisma.entity.findFirst({
        where: { name: entityData.name },
      });

      if (existing) {
        entityMap.set(entityData.name, existing.id);
      } else {
        const created = await prisma.entity.create({
          data: {
            name: entityData.name,
            type: entityData.type,
            description: entityData.description ?? null,
            properties: entityData.properties
              ? JSON.stringify(entityData.properties)
              : null,
          },
        });
        entityMap.set(entityData.name, created.id);
        entitiesCreated++;
      }
    }

    // Create relationships
    for (const relData of validated.relationships) {
      let fromId = relData.fromEntityId;
      let toId = relData.toEntityId;

      // Resolve by name if IDs not provided
      if (!fromId && relData.fromEntityName) {
        fromId = entityMap.get(relData.fromEntityName);
        if (!fromId) {
          // Try to find in database
          const found = await prisma.entity.findFirst({
            where: { name: relData.fromEntityName },
          });
          if (found) fromId = found.id;
        }
      }

      if (!toId && relData.toEntityName) {
        toId = entityMap.get(relData.toEntityName);
        if (!toId) {
          const found = await prisma.entity.findFirst({
            where: { name: relData.toEntityName },
          });
          if (found) toId = found.id;
        }
      }

      if (!fromId || !toId) {
        continue; // Skip if we can't resolve both entities
      }

      try {
        await prisma.relationship.create({
          data: {
            fromEntityId: fromId,
            toEntityId: toId,
            type: relData.type,
            properties: relData.properties
              ? JSON.stringify(relData.properties)
              : null,
          },
        });
        relationshipsCreated++;
      } catch {
        // Skip duplicate relationships (unique constraint violation)
        continue;
      }
    }

    return NextResponse.json({
      entitiesCreated,
      relationshipsCreated,
      message: `Successfully imported ${entitiesCreated} entities and ${relationshipsCreated} relationships`,
    });
  } catch (error) {
    if (error instanceof Error && error.name === "ZodError") {
      return NextResponse.json(
        { error: "Validation failed", details: error },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
