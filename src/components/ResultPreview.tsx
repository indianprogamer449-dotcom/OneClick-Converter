import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, FileText, Image, File } from "lucide-react";

interface ResultPreviewProps {
  result: any;
  toolId: string;
}

export function ResultPreview({ result, toolId }: ResultPreviewProps) {
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [textPreview, setTextPreview] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setPreviewUrls([]);
    setTextPreview("");
    setCurrentPage(0);

    const generate = async () => {
      try {
        // PDF output - render pages as images
        if (result.type === "single" && result.data instanceof Uint8Array) {
          const pdfjsLib = await import("pdfjs-dist");
          pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
            "pdfjs-dist/build/pdf.worker.min.mjs",
            import.meta.url
          ).toString();
          const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(result.data) }).promise;
          const urls: string[] = [];
          const maxPages = Math.min(pdf.numPages, 6);
          for (let i = 1; i <= maxPages; i++) {
            const page = await pdf.getPage(i);
            const scale = 1.5;
            const viewport = page.getViewport({ scale });
            const canvas = document.createElement("canvas");
            canvas.width = viewport.width;
            canvas.height = viewport.height;
            const ctx = canvas.getContext("2d")!;
            await (page.render({ canvasContext: ctx, viewport } as any)).promise;
            urls.push(canvas.toDataURL("image/jpeg", 0.85));
          }
          if (!cancelled) setPreviewUrls(urls);
        }
        // ZIP with images (pdf-to-jpg, pdf-to-png, pdf-to-ppt, compress-images)
        else if (result.type === "zip" && result.files?.length > 0) {
          const urls: string[] = [];
          const maxFiles = Math.min(result.files.length, 6);
          for (let i = 0; i < maxFiles; i++) {
            const fileData = result.files[i].data;
            if (fileData instanceof Blob) {
              urls.push(URL.createObjectURL(fileData));
            } else if (fileData instanceof Uint8Array) {
              // PDF pages in split
              try {
                const pdfjsLib = await import("pdfjs-dist");
                pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
                  "pdfjs-dist/build/pdf.worker.min.mjs",
                  import.meta.url
                ).toString();
                const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(fileData) }).promise;
                const page = await pdf.getPage(1);
                const scale = 1.2;
                const viewport = page.getViewport({ scale });
                const canvas = document.createElement("canvas");
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                const ctx = canvas.getContext("2d")!;
                await (page.render({ canvasContext: ctx, viewport } as any)).promise;
                urls.push(canvas.toDataURL("image/jpeg", 0.8));
              } catch {
                // skip if can't render
              }
            }
          }
          if (!cancelled) setPreviewUrls(urls);
        }
        // Blob results (text, csv)
        else if (result.type === "blob" && result.data instanceof Blob) {
          if (result.data.type.startsWith("text") || result.name?.endsWith(".txt") || result.name?.endsWith(".csv")) {
            const text = await result.data.text();
            if (!cancelled) setTextPreview(text.slice(0, 2000));
          }
        }
      } catch (err) {
        console.error("Preview generation error:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    generate();
    return () => {
      cancelled = true;
      previewUrls.forEach(url => {
        if (url.startsWith("blob:")) URL.revokeObjectURL(url);
      });
    };
  }, [result]);

  if (loading) {
    return (
      <div className="rounded-xl border bg-card p-6 shadow-card">
        <div className="flex items-center justify-center gap-2 text-muted-foreground">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span className="text-sm">Generating preview...</span>
        </div>
      </div>
    );
  }

  // Image/PDF page previews
  if (previewUrls.length > 0) {
    return (
      <div className="rounded-xl border bg-card shadow-card overflow-hidden">
        <div className="flex items-center justify-between border-b px-4 py-2.5">
          <div className="flex items-center gap-2 text-sm font-medium text-foreground">
            <Image className="h-4 w-4 text-primary" />
            Preview
          </div>
          {previewUrls.length > 1 && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage(p => Math.max(0, p - 1))}
                disabled={currentPage === 0}
                className="rounded-md p-1 text-muted-foreground hover:text-foreground hover:bg-secondary disabled:opacity-30 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="text-xs text-muted-foreground min-w-[60px] text-center">
                {currentPage + 1} / {previewUrls.length}
                {result.type === "zip" && result.files?.length > previewUrls.length && (
                  <span> of {result.files.length}</span>
                )}
              </span>
              <button
                onClick={() => setCurrentPage(p => Math.min(previewUrls.length - 1, p + 1))}
                disabled={currentPage === previewUrls.length - 1}
                className="rounded-md p-1 text-muted-foreground hover:text-foreground hover:bg-secondary disabled:opacity-30 transition-colors"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
        <div className="flex items-center justify-center bg-muted/30 p-4">
          <img
            src={previewUrls[currentPage]}
            alt={`Preview page ${currentPage + 1}`}
            className="max-h-[400px] w-auto rounded-lg shadow-md object-contain"
          />
        </div>
        {previewUrls.length > 1 && (
          <div className="flex gap-2 overflow-x-auto p-3 border-t bg-muted/20">
            {previewUrls.map((url, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i)}
                className={`shrink-0 rounded-md overflow-hidden border-2 transition-all ${
                  i === currentPage ? "border-primary shadow-md scale-105" : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                <img src={url} alt={`Thumb ${i + 1}`} className="h-16 w-auto object-contain" />
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Text preview
  if (textPreview) {
    return (
      <div className="rounded-xl border bg-card shadow-card overflow-hidden">
        <div className="flex items-center gap-2 border-b px-4 py-2.5 text-sm font-medium text-foreground">
          <FileText className="h-4 w-4 text-primary" />
          Preview — {result.name}
        </div>
        <pre className="max-h-[300px] overflow-auto p-4 text-xs text-muted-foreground whitespace-pre-wrap leading-relaxed font-mono">
          {textPreview}
          {textPreview.length >= 2000 && "\n\n... (truncated)"}
        </pre>
      </div>
    );
  }

  // Fallback - file info
  return (
    <div className="rounded-xl border bg-card p-5 shadow-card">
      <div className="flex items-center gap-3">
        <File className="h-8 w-8 text-primary" />
        <div>
          <p className="text-sm font-medium text-foreground">{result.name || result.zipName}</p>
          <p className="text-xs text-muted-foreground">
            {result.type === "zip" ? `${result.files?.length} files ready` : "File ready for download"}
          </p>
        </div>
      </div>
    </div>
  );
}
