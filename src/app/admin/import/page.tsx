"use client";

import { useState, useRef } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Upload, Download, FileJson, Loader2 } from "lucide-react";

const EXAMPLE_FORMAT = `{
  "entities": [
    {
      "name": "Acme Corp",
      "type": "company",
      "description": "A technology company"
    },
    {
      "name": "Jane Smith",
      "type": "person",
      "description": "Angel investor"
    }
  ],
  "relationships": [
    {
      "fromEntityName": "Jane Smith",
      "toEntityName": "Acme Corp",
      "type": "invested_in"
    }
  ]
}`;

export default function AdminImportPage() {
  const [jsonInput, setJsonInput] = useState("");
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      if (typeof text === "string") {
        setJsonInput(text);
        toast.success("File loaded successfully");
      }
    };
    reader.onerror = () => {
      toast.error("Failed to read file");
    };
    reader.readAsText(file);

    // Reset file input so the same file can be selected again
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleImport = async () => {
    if (!jsonInput.trim()) {
      toast.error("Please enter or upload JSON data");
      return;
    }

    let parsed;
    try {
      parsed = JSON.parse(jsonInput);
    } catch {
      toast.error("Invalid JSON format. Please check your input.");
      return;
    }

    setImporting(true);
    try {
      const res = await fetch("/api/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Import failed");
      }

      const result = await res.json();
      toast.success(
        `Imported ${result.entitiesCreated} entities and ${result.relationshipsCreated} relationships`
      );
      setJsonInput("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Import failed");
    } finally {
      setImporting(false);
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await fetch("/api/export");
      if (!res.ok) throw new Error("Export failed");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "network-export.json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      toast.success("Export downloaded successfully");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Export failed");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="container mx-auto py-8 px-4 max-w-3xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">Import / Export</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Import entities and relationships from JSON, or export your data.
          </p>
        </div>
        <Button variant="outline" onClick={handleExport} disabled={exporting}>
          {exporting ? (
            <Loader2 className="size-4 mr-1 animate-spin" />
          ) : (
            <Download className="size-4 mr-1" />
          )}
          Export
        </Button>
      </div>

      <div className="space-y-6">
        <div className="border rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <FileJson className="size-5 text-muted-foreground" />
            <Label className="text-base font-semibold">Expected Format</Label>
          </div>
          <pre className="bg-muted rounded-md p-4 text-xs overflow-x-auto whitespace-pre">
            {EXAMPLE_FORMAT}
          </pre>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label htmlFor="json-input" className="text-base font-semibold">
              JSON Data
            </Label>
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                className="hidden"
                id="file-upload"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="size-3.5 mr-1" />
                Upload .json
              </Button>
            </div>
          </div>
          <textarea
            id="json-input"
            className="w-full min-h-[300px] rounded-md border border-input bg-background px-3 py-2 text-sm font-mono shadow-xs placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
            placeholder="Paste your JSON data here..."
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
          />
        </div>

        <Button
          onClick={handleImport}
          disabled={importing || !jsonInput.trim()}
          className="w-full"
        >
          {importing ? (
            <Loader2 className="size-4 mr-1 animate-spin" />
          ) : (
            <Upload className="size-4 mr-1" />
          )}
          Import Data
        </Button>
      </div>
    </div>
  );
}
