import { Entity, Relationship } from "@prisma/client";
import { GraphData, GraphNode, GraphLink } from "@/types";
import { getEntityColor } from "./constants";

type EntityWithRelations = Entity & {
  outgoingRelationships: Relationship[];
  incomingRelationships: Relationship[];
};

export function transformToGraphData(entities: EntityWithRelations[]): GraphData {
  const nodes: GraphNode[] = entities.map((entity) => {
    const connectionCount =
      entity.outgoingRelationships.length + entity.incomingRelationships.length;
    return {
      id: entity.id,
      name: entity.name,
      type: entity.type,
      color: getEntityColor(entity.type),
      val: Math.max(connectionCount, 1),
      description: entity.description || undefined,
    };
  });

  const linkSet = new Set<string>();
  const links: GraphLink[] = [];

  for (const entity of entities) {
    for (const rel of entity.outgoingRelationships) {
      const key = `${rel.fromEntityId}-${rel.toEntityId}-${rel.type}`;
      if (!linkSet.has(key)) {
        linkSet.add(key);
        links.push({
          source: rel.fromEntityId,
          target: rel.toEntityId,
          type: rel.type,
          label: rel.type.replace(/_/g, " "),
        });
      }
    }
  }

  return { nodes, links };
}
