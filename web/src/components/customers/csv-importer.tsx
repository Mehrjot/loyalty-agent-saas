"use client";

import { useState, useRef } from "react";
import { toast } from "sonner";
import { Upload, Loader2, FileUp, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { api } from "@/lib/api";
import { useMutation } from "@/lib/hooks";
import { cn } from "@/lib/utils";

export function CSVImporter({ onSuccess }: { onSuccess?: () => void }) {
  const [activeTab, setActiveTab] = useState<"upload" | "paste">("upload");
  const [dragActive, setDragActive] = useState(false);
  const [csvText, setCsvText] = useState("");
  const [preview, setPreview] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { mutate: importMutate, loading, error } = useMutation(api.importCustomers);

  function parseCSV(text: string) {
    const lines = text.trim().split('\n').slice(0, 3);
    setPreview(lines);
    setCsvText(text);
  }

  function handleFile(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      parseCSV(text);
    };
    reader.readAsText(file);
  }

  function handleDrag(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }

  async function submit() {
    if (!csvText.trim()) {
      toast.error("CSV is empty");
      return;
    }
    const result = await importMutate(csvText);
    if (result) {
      toast.success(result.message);
      setCsvText("");
      setPreview([]);
      onSuccess?.();
    }
  }

  const isValid = csvText.trim().length > 0;

  return (
    <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "upload" | "paste")}>
      <TabsList>
        <TabsTrigger value="upload">Upload file</TabsTrigger>
        <TabsTrigger value="paste">Paste CSV</TabsTrigger>
      </TabsList>

      <TabsContent value="upload" className="space-y-4">
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.txt"
          onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          className="hidden"
        />
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={cn(
            "rounded-lg border-2 border-dashed p-8 text-center transition-colors",
            dragActive
              ? "border-primary bg-primary/5"
              : "border-border bg-secondary/30"
          )}
        >
          <FileUp className="mx-auto h-8 w-8 text-muted-foreground" />
          <p className="mt-2 text-sm font-medium text-foreground">
            Drag a CSV file here, or{" "}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="text-primary hover:underline"
            >
              click to select
            </button>
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            .csv or .txt files up to 10MB
          </p>
        </div>
      </TabsContent>

      <TabsContent value="paste" className="space-y-4">
        <Textarea
          placeholder={`name,email,city,total_spend,orders_count,loyalty_tier,last_order_days_ago
Alice Johnson,alice@example.com,Mumbai,1500,12,gold,10
Bob Smith,bob@example.com,Delhi,450,3,silver,45`}
          value={csvText}
          onChange={(e) => parseCSV(e.target.value)}
          rows={8}
        />
      </TabsContent>

      {preview.length > 0 && (
        <div className="rounded-lg bg-secondary/50 p-3">
          <p className="mb-2 text-xs font-semibold text-muted-foreground">
            Preview ({preview.length} lines):
          </p>
          <div className="space-y-1 font-mono text-xs text-foreground">
            {preview.map((line, i) => (
              <p key={i} className="truncate text-ellipsis">
                {line}
              </p>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="flex gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 dark:border-rose-900/30 dark:bg-rose-950/20">
          <AlertCircle className="h-4 w-4 flex-shrink-0 text-rose-600 dark:text-rose-400" />
          <p className="text-sm text-rose-700 dark:text-rose-400">{error}</p>
        </div>
      )}

      <Button
        onClick={submit}
        disabled={!isValid || loading}
        className="w-full"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Importing…
          </>
        ) : (
          <>
            <Upload className="h-4 w-4" />
            Import customers
          </>
        )}
      </Button>
    </Tabs>
  );
}
