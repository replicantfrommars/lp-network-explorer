"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Plus, Trash2, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { RELATIONSHIP_TYPES } from "@/lib/constants";

interface EntitySummary {
  id: string;
  name: string;
  type: string;
}

interface Relationship {
  id: string;
  fromEntityId: string;
  toEntityId: string;
  type: string;
  properties: string | null;
  createdAt: string;
  updatedAt: string;
  fromEntity: EntitySummary;
  toEntity: EntitySummary;
}

export default function RelationshipsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [deleteTarget, setDeleteTarget] = useState<Relationship | null>(null);
  const [deleting, setDeleting] = useState(false);

  const isAdmin = (session?.user as { role?: string } | undefined)?.role === "ADMIN";

  const fetchRelationships = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (typeFilter && typeFilter !== "all") {
        params.set("type", typeFilter);
      }
      const url = `/api/relationships${params.toString() ? `?${params}` : ""}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch relationships");
      const data = await res.json();
      setRelationships(data);
    } catch {
      toast.error("Failed to load relationships");
    } finally {
      setLoading(false);
    }
  }, [typeFilter]);

  useEffect(() => {
    fetchRelationships();
  }, [fetchRelationships]);

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/relationships/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to delete relationship");
      }
      toast.success("Relationship deleted");
      setDeleteTarget(null);
      fetchRelationships();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to delete relationship"
      );
    } finally {
      setDeleting(false);
    }
  }

  function formatType(type: string) {
    return type.replace(/_/g, " ");
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Relationships</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Manage connections between entities in your network
          </p>
        </div>
        {isAdmin && (
          <Button onClick={() => router.push("/relationships/new")}>
            <Plus className="size-4 mr-1" />
            New Relationship
          </Button>
        )}
      </div>

      <div className="flex items-center gap-4 mb-6">
        <div className="w-64">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {RELATIONSHIP_TYPES.map((type) => (
                <SelectItem key={type} value={type}>
                  {formatType(type)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="size-6 animate-spin text-muted-foreground" />
        </div>
      ) : relationships.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p>No relationships found.</p>
          {isAdmin && (
            <Button
              variant="outline"
              className="mt-4"
              onClick={() => router.push("/relationships/new")}
            >
              <Plus className="size-4 mr-1" />
              Create your first relationship
            </Button>
          )}
        </div>
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>From Entity</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>To Entity</TableHead>
              {isAdmin && <TableHead className="text-right">Actions</TableHead>}
            </TableRow>
          </TableHeader>
          <TableBody>
            {relationships.map((rel) => (
              <TableRow key={rel.id}>
                <TableCell>
                  <div className="font-medium">{rel.fromEntity.name}</div>
                  <div className="text-xs text-muted-foreground capitalize">
                    {rel.fromEntity.type}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <ArrowRight className="size-4 text-muted-foreground" />
                    <Badge variant="secondary">{formatType(rel.type)}</Badge>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="font-medium">{rel.toEntity.name}</div>
                  <div className="text-xs text-muted-foreground capitalize">
                    {rel.toEntity.type}
                  </div>
                </TableCell>
                {isAdmin && (
                  <TableCell className="text-right">
                    <Button
                      variant="destructive"
                      size="icon-sm"
                      onClick={() => setDeleteTarget(rel)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </TableCell>
                )}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Relationship</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the relationship between{" "}
              <strong>{deleteTarget?.fromEntity.name}</strong> and{" "}
              <strong>{deleteTarget?.toEntity.name}</strong>? This action cannot
              be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? (
                <>
                  <Loader2 className="size-4 mr-1 animate-spin" />
                  Deleting...
                </>
              ) : (
                "Delete"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
