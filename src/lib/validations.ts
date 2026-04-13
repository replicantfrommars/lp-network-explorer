import { z } from "zod";

export const entitySchema = z.object({
  name: z.string().min(1, "Name is required").max(255),
  type: z.string().min(1, "Type is required").max(100),
  description: z.string().optional().nullable(),
  properties: z.record(z.string(), z.unknown()).optional().nullable(),
});

export const relationshipSchema = z.object({
  fromEntityId: z.string().min(1, "Source entity is required"),
  toEntityId: z.string().min(1, "Target entity is required"),
  type: z.string().min(1, "Type is required").max(100),
  properties: z.record(z.string(), z.unknown()).optional().nullable(),
});

export const importSchema = z.object({
  entities: z.array(entitySchema),
  relationships: z.array(
    z.object({
      fromEntityName: z.string().optional(),
      toEntityName: z.string().optional(),
      fromEntityId: z.string().optional(),
      toEntityId: z.string().optional(),
      type: z.string().min(1),
      properties: z.record(z.string(), z.unknown()).optional().nullable(),
    })
  ),
});

export const userCreateSchema = z.object({
  email: z.string().email("Invalid email"),
  name: z.string().min(1, "Name is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["ADMIN", "USER"]).default("USER"),
});

export const userUpdateSchema = z.object({
  email: z.string().email().optional(),
  name: z.string().min(1).optional(),
  password: z.string().min(6).optional(),
  role: z.enum(["ADMIN", "USER"]).optional(),
});
