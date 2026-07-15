"use client";

import { useRef } from "react";
import { Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { UploadedFile } from "@/lib/types";

export function FileDropzone({
  files,
  onFiles,
  onRemove,
}: {
  files: UploadedFile[];
  onFiles: (files: UploadedFile[]) => void;
  onRemove: (name: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const upload = async (picked: FileList | null) => {
    if (!picked?.length) return;

    const parsed: UploadedFile[] = [];
    for (const file of Array.from(picked)) {
      const formData = new FormData();
      formData.set("file", file);
      const response = await fetch("/api/upload", { method: "POST", body: formData });
      const data = (await response.json()) as { file?: UploadedFile };
      if (data.file) parsed.push(data.file);
    }

    onFiles(parsed);
  };

  return (
    <div
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        void upload(event.dataTransfer.files);
      }}
      className="rounded-lg border border-dashed border-zinc-700 p-3"
    >
      <div className="flex items-center justify-between">
        <p className="text-xs text-zinc-400">Drag & drop files/images (PDF, DOCX, TXT, CSV, image)</p>
        <Button size="sm" variant="ghost" onClick={() => inputRef.current?.click()}>
          <Upload className="h-4 w-4" /> Upload
        </Button>
      </div>
      <input
        ref={inputRef}
        type="file"
        className="hidden"
        multiple
        onChange={(event) => {
          void upload(event.target.files);
          event.currentTarget.value = "";
        }}
      />
      {files.length > 0 ? (
        <div className="mt-3 flex flex-wrap gap-2">
          {files.map((file) => (
            <span key={file.name} className="inline-flex items-center gap-1 rounded bg-zinc-800 px-2 py-1 text-xs">
              {file.name}
              <button onClick={() => onRemove(file.name)} type="button" aria-label="Remove file">
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}
