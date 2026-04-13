export const ENTITY_TYPE_COLORS: Record<string, string> = {
  investor: "#3b82f6",
  company: "#10b981",
  fund: "#8b5cf6",
  person: "#f59e0b",
  organization: "#ef4444",
};

export const DEFAULT_COLOR = "#6b7280";

export const ENTITY_TYPES = ["investor", "company", "fund", "person", "organization"] as const;

export const RELATIONSHIP_TYPES = [
  "invested_in",
  "partner_of",
  "board_member",
  "acquired",
  "funded_by",
  "subsidiary_of",
  "advisor_to",
] as const;

export function getEntityColor(type: string): string {
  return ENTITY_TYPE_COLORS[type.toLowerCase()] || DEFAULT_COLOR;
}
