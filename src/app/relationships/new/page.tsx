"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RELATIONSHIP_TYPES } from "@/lib/constants";

interface Entity {
  id: string;
  name: string;
  type: string;
}

export default function NewRelationshipPage() {
  const router = useRouter();
  const [entities, setEntities] = useState<Entity[]>([]);
  const [loadingEntities, setLoadingEntities] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [fromEntityId, setFromEntityId] = useState("");
  const [toEntityId, setToEntityId] = useState("");
  const [type, setType] = useState("");

  useEffect(() => {
    async function fetchEntities() {
      try {
        const res = await fetch("/api/entities");
        if (!res.ok) throw new Error("Failed to fetch entities");
        const data = await res.json();
        setEntities(data);
      } catch {
        toast.error("Failed to load entities");
      } finally {
        setLoadingEntities(false);
      }
    }
    fetchEntities();
  }, []);

  function formatType(t: string) {
    return t.replace(/_/g, " ");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!fromEntityId || !toEntityId || !type) {
      toast.error("Please fill in all fields");
      return;
    }

    if (fromEntityId === toEntityId) {
      toast.error("Source and target entities must be different");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/relationships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fromEntityId, toEntityId, type }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to create relationship");
      }

      toast.success("Relationship created successfully");
      router.push("/relationships");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create relationship"
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loadingEntities) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-2xl">
      <Card>
        <CardHeader>
          <CardTitle>New Relationship</CardTitle>
          <CardDescription>
            Create a new connection between two entities in the network
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="fromEntity">From Entity</Label>
              <Select value={fromEntityId} onValueChange={setFromEntityId}>
                <SelectTrigger id="fromEntity">
                  <SelectValue placeholder="Select source entity" />
                </SelectTrigger>
                <SelectContent>
                  {entities.map((entity) => (
                    <SelectItem key={entity.id} value={entity.id}>
                      {entity.name}{" "}
                      <span className="text-muted-foreground capitalize">
                        ({entity.type})
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Relationship Type</Label>
              <Select value={type} onValueChange={setType}>
                <SelectTrigger id="type">
                  <SelectValue placeholder="Select relationship type" />
                </SelectTrigger>
                <SelectContent>
                  {RELATIONSHIP_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {formatType(t)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="toEntity">To Entity</Label>
              <Select value={toEntityId} onValueChange={setToEntityId}>
                <SelectTrigger id="toEntity">
                  <SelectValue placeholder="Select target entity" />
                </SelectTrigger>
                <SelectContent>
                  {entities.map((entity) => (
                    <SelectItem key={entity.id} value={entity.id}>
                      {entity.name}{" "}
                      <span className="text-muted-foreground capitalize">
                        ({entity.type})
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/relationships")}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="size-4 mr-1 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create Relationship"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
