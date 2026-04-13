"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { ArrowLeft, Pencil, Save, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ENTITY_TYPES, ENTITY_TYPE_COLORS } from "@/lib/constants";

interface RelatedEntity {
  id: string;
  name: string;
  type: string;
}

interface Relationship {
  id: string;
  type: string;
  fromEntity: RelatedEntity;
  toEntity: RelatedEntity;
}

interface Entity {
  id: string;
  name: string;
  type: string;
  description: string | null;
  properties: string | null;
  createdAt: string;
  updatedAt: string;
  outgoingRelationships: Relationship[];
  incomingRelationships: Relationship[];
}

export default function EntityDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session } = useSession();
  const [entity, setEntity] = useState<Entity | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    type: "",
    description: "",
  });

  const isAdmin = (session?.user as { role?: string })?.role === "ADMIN";

  useEffect(() => {
    async function fetchEntity() {
      setLoading(true);
      try {
        const res = await fetch(`/api/entities/${params.id}`);
        if (!res.ok) throw new Error("Failed to fetch entity");
        const data = await res.json();
        setEntity(data);
        setEditForm({
          name: data.name,
          type: data.type,
          description: data.description || "",
        });
      } catch {
        toast.error("Failed to load entity");
      } finally {
        setLoading(false);
      }
    }
    fetchEntity();
  }, [params.id]);

  async function handleSave() {
    if (!entity) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/entities/${entity.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editForm.name,
          type: editForm.type,
          description: editForm.description || null,
        }),
      });
      if (!res.ok) throw new Error("Failed to update entity");
      const updated = await res.json();
      setEntity({ ...entity, ...updated });
      setEditing(false);
      toast.success("Entity updated successfully");
    } catch {
      toast.error("Failed to update entity");
    } finally {
      setSaving(false);
    }
  }

  function cancelEdit() {
    if (entity) {
      setEditForm({
        name: entity.name,
        type: entity.type,
        description: entity.description || "",
      });
    }
    setEditing(false);
  }

  if (loading) {
    return (
      <div className="container mx-auto py-6 px-4">
        <div className="text-center py-12 text-muted-foreground">
          Loading entity...
        </div>
      </div>
    );
  }

  if (!entity) {
    return (
      <div className="container mx-auto py-6 px-4">
        <div className="text-center py-12 text-muted-foreground">
          Entity not found.
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 px-4 space-y-6">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon-sm" onClick={() => router.push("/entities")}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-2xl font-bold">Entity Details</h1>
      </div>

      <div className="rounded-lg border p-6 space-y-4">
        {editing ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Name</Label>
              <Input
                id="edit-name"
                value={editForm.name}
                onChange={(e) =>
                  setEditForm({ ...editForm, name: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-type">Type</Label>
              <Select
                value={editForm.type}
                onValueChange={(value) =>
                  setEditForm({ ...editForm, type: value })
                }
              >
                <SelectTrigger id="edit-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ENTITY_TYPES.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={editForm.description}
                onChange={(e) =>
                  setEditForm({ ...editForm, description: e.target.value })
                }
                rows={3}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSave} disabled={saving}>
                <Save className="h-4 w-4 mr-1" />
                {saving ? "Saving..." : "Save"}
              </Button>
              <Button variant="outline" onClick={cancelEdit}>
                <X className="h-4 w-4 mr-1" />
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <h2 className="text-xl font-semibold">{entity.name}</h2>
                <Badge
                  variant="secondary"
                  style={{
                    backgroundColor: `${ENTITY_TYPE_COLORS[entity.type] || "#6b7280"}20`,
                    color: ENTITY_TYPE_COLORS[entity.type] || "#6b7280",
                    borderColor: `${ENTITY_TYPE_COLORS[entity.type] || "#6b7280"}40`,
                  }}
                >
                  {entity.type}
                </Badge>
              </div>
              {isAdmin && (
                <Button variant="outline" onClick={() => setEditing(true)}>
                  <Pencil className="h-4 w-4 mr-1" />
                  Edit
                </Button>
              )}
            </div>
            {entity.description && (
              <p className="text-muted-foreground">{entity.description}</p>
            )}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Outgoing Relationships</h3>
        {entity.outgoingRelationships.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No outgoing relationships.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Relationship</TableHead>
                <TableHead>Target Entity</TableHead>
                <TableHead>Target Type</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entity.outgoingRelationships.map((rel) => (
                <TableRow key={rel.id}>
                  <TableCell>
                    <Badge variant="outline">{rel.type}</Badge>
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/entities/${rel.toEntity.id}`}
                      className="text-primary hover:underline"
                    >
                      {rel.toEntity.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      style={{
                        backgroundColor: `${ENTITY_TYPE_COLORS[rel.toEntity.type] || "#6b7280"}20`,
                        color:
                          ENTITY_TYPE_COLORS[rel.toEntity.type] || "#6b7280",
                        borderColor: `${ENTITY_TYPE_COLORS[rel.toEntity.type] || "#6b7280"}40`,
                      }}
                    >
                      {rel.toEntity.type}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Incoming Relationships</h3>
        {entity.incomingRelationships.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No incoming relationships.
          </p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Source Entity</TableHead>
                <TableHead>Source Type</TableHead>
                <TableHead>Relationship</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entity.incomingRelationships.map((rel) => (
                <TableRow key={rel.id}>
                  <TableCell>
                    <Link
                      href={`/entities/${rel.fromEntity.id}`}
                      className="text-primary hover:underline"
                    >
                      {rel.fromEntity.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="secondary"
                      style={{
                        backgroundColor: `${ENTITY_TYPE_COLORS[rel.fromEntity.type] || "#6b7280"}20`,
                        color:
                          ENTITY_TYPE_COLORS[rel.fromEntity.type] || "#6b7280",
                        borderColor: `${ENTITY_TYPE_COLORS[rel.fromEntity.type] || "#6b7280"}40`,
                      }}
                    >
                      {rel.fromEntity.type}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{rel.type}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
