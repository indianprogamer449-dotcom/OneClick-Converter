import { useState, useCallback } from "react";
import { saveAs } from "file-saver";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Download, Loader2, CheckCircle2, Eye } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FileDropZone } from "@/components/FileDropZone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getToolById } from "@/lib/tools-data";
import { ResultPreview } from "@/components/ResultPreview";
import { SEOHead } from "@/components/SEOHead";
import { toast } from "sonner";
import {
  mergePDFs, splitPDF, rotatePDF, extractPages, deletePages,
  addPageNumbers, addWatermark, removeWatermark, compressPDF, protectPDF,
  unlockPDF, encryptPDF,
  imagesToPDF, pdfToImages, pdfToWord, pdfToExcel, pdfToPPT,
  compressImages, ocrPDF, eSignPDF, fillPDFForm, getPDFFormFields,
  downloadBlob, downloadAsZip,
  convertImageFormat, resizeImage, cropImage, removeBackground,
} from "@/lib/pdf-utils";

type Status = "idle" | "processing" | "done" | "error";

export default function ToolPage() {
  const { toolId } = useParams<{ toolId: string }>();
  const tool = getToolById(toolId || "");

  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<any>(null);

  // Tool-specific options
  const [rotateAngle, setRotateAngle] = useState(90);
  const [pageInput, setPageInput] = useState("");
  const [watermarkText, setWatermarkText] = useState("CONFIDENTIAL");
  const [password, setPassword] = useState("");
  const [signatureText, setSignatureText] = useState("");
  const [formFields, setFormFields] = useState<string[]>([]);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [extractedText, setExtractedText] = useState("");
  const [resizeWidth, setResizeWidth] = useState(800);
  const [resizeHeight, setResizeHeight] = useState(600);

  const imageToolIds = ["jpg-to-png", "png-to-jpg", "image-resize", "image-compress", "image-crop", "background-remover", "image-converter"];
  const isMultiFile = ["merge-pdf", "images-to-pdf", "jpg-to-pdf", "png-to-pdf", "compress-images", "scan-to-pdf"].includes(tool?.id || "");
  const acceptType = ["jpg-to-pdf", "png-to-pdf", "images-to-pdf", "compress-images", "scan-to-pdf", ...imageToolIds].includes(tool?.id || "")
    ? "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
    : ".pdf";

  const handleFiles = useCallback(async (newFiles: File[]) => {
    const updated = isMultiFile ? [...files, ...newFiles] : newFiles;
    setFiles(updated);
    setStatus("idle");
    setResult(null);
    setExtractedText("");

    // Auto-detect form fields for fill-pdf-form
    if (tool?.id === "fill-pdf-form" && newFiles[0]?.name.endsWith(".pdf")) {
      try {
        const fields = await getPDFFormFields(newFiles[0]);
        setFormFields(fields);
        setFormValues({});
      } catch {
        setFormFields([]);
      }
    }
  }, [isMultiFile, files, tool?.id]);

  const removeFile = useCallback((index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  }, []);

  const parsePageNumbers = (input: string): number[] => {
    const nums: number[] = [];
    input.split(",").forEach(part => {
      const trimmed = part.trim();
      if (trimmed.includes("-")) {
        const [start, end] = trimmed.split("-").map(Number);
        if (!isNaN(start) && !isNaN(end)) {
          for (let i = start; i <= end; i++) nums.push(i);
        }
      } else {
        const n = Number(trimmed);
        if (!isNaN(n)) nums.push(n);
      }
    });
    return nums;
  };

  const process = async () => {
    if (files.length === 0) {
      toast.error("Please select files first");
      return;
    }
    setStatus("processing");
    try {
      switch (tool?.id) {
        case "merge-pdf": {
          const data = await mergePDFs(files);
          setResult({ type: "single", data, name: "merged.pdf" });
          break;
        }
        case "split-pdf": {
          const parts = await splitPDF(files[0]);
          setResult({ type: "zip", files: parts.map(p => ({ name: p.name, data: p.data })), zipName: "split_pages.zip" });
          break;
        }
        case "rotate-pdf": {
          const data = await rotatePDF(files[0], rotateAngle);
          setResult({ type: "single", data, name: `rotated_${files[0].name}` });
          break;
        }
        case "extract-pages": {
          const pages = parsePageNumbers(pageInput);
          if (pages.length === 0) { toast.error("Enter page numbers"); setStatus("idle"); return; }
          const data = await extractPages(files[0], pages);
          setResult({ type: "single", data, name: `extracted_${files[0].name}` });
          break;
        }
        case "delete-pages": {
          const pages = parsePageNumbers(pageInput);
          if (pages.length === 0) { toast.error("Enter page numbers"); setStatus("idle"); return; }
          const data = await deletePages(files[0], pages);
          setResult({ type: "single", data, name: `modified_${files[0].name}` });
          break;
        }
        case "add-page-numbers": {
          const data = await addPageNumbers(files[0]);
          setResult({ type: "single", data, name: `numbered_${files[0].name}` });
          break;
        }
        case "add-watermark": {
          if (!watermarkText.trim()) { toast.error("Enter watermark text"); setStatus("idle"); return; }
          const data = await addWatermark(files[0], watermarkText);
          setResult({ type: "single", data, name: `watermarked_${files[0].name}` });
          break;
        }
        case "remove-watermark": {
          const data = await removeWatermark(files[0]);
          setResult({ type: "single", data, name: `cleaned_${files[0].name}` });
          break;
        }
        case "compress-pdf":
        case "reduce-file-size": {
          const data = await compressPDF(files[0]);
          setResult({ type: "single", data, name: `compressed_${files[0].name}`, originalSize: files[0].size, newSize: data.length });
          break;
        }
        case "protect-pdf":
        case "encrypt-pdf": {
          if (!password.trim()) { toast.error("Enter a password"); setStatus("idle"); return; }
          const data = tool.id === "encrypt-pdf" ? await encryptPDF(files[0], password) : await protectPDF(files[0], password);
          setResult({ type: "single", data, name: `protected_${files[0].name}` });
          break;
        }
        case "unlock-pdf":
        case "remove-password": {
          if (!password.trim()) { toast.error("Enter the current password"); setStatus("idle"); return; }
          const data = await unlockPDF(files[0], password);
          setResult({ type: "single", data, name: `unlocked_${files[0].name}` });
          break;
        }
        case "jpg-to-pdf":
        case "png-to-pdf":
        case "images-to-pdf":
        case "scan-to-pdf": {
          const data = await imagesToPDF(files);
          setResult({ type: "single", data, name: "converted.pdf" });
          break;
        }
        case "pdf-to-jpg": {
          const images = await pdfToImages(files[0], "image/jpeg");
          setResult({ type: "zip", files: images.map(img => ({ name: img.name, data: img.blob })), zipName: "pdf_as_jpg.zip" });
          break;
        }
        case "pdf-to-png": {
          const images = await pdfToImages(files[0], "image/png");
          setResult({ type: "zip", files: images.map(img => ({ name: img.name, data: img.blob })), zipName: "pdf_as_png.zip" });
          break;
        }
        case "pdf-to-word": {
          const blob = await pdfToWord(files[0]);
          setResult({ type: "blob", data: blob, name: files[0].name.replace(".pdf", ".txt") });
          break;
        }
        case "pdf-to-excel": {
          const blob = await pdfToExcel(files[0]);
          setResult({ type: "blob", data: blob, name: files[0].name.replace(".pdf", ".csv") });
          break;
        }
        case "pdf-to-ppt": {
          const images = await pdfToPPT(files[0]);
          setResult({ type: "zip", files: images.map(img => ({ name: img.name, data: img.blob })), zipName: "pdf_as_slides.zip" });
          break;
        }
        case "compress-images": {
          const compressed = await compressImages(files);
          const totalOriginal = compressed.reduce((s, c) => s + c.originalSize, 0);
          const totalNew = compressed.reduce((s, c) => s + c.blob.size, 0);
          if (compressed.length === 1) {
            setResult({ type: "blob", data: compressed[0].blob, name: compressed[0].name, originalSize: totalOriginal, newSize: totalNew });
          } else {
            setResult({ type: "zip", files: compressed.map(c => ({ name: c.name, data: c.blob })), zipName: "compressed_images.zip", originalSize: totalOriginal, newSize: totalNew });
          }
          break;
        }
        case "ocr-pdf": {
          const text = await ocrPDF(files[0]);
          setExtractedText(text);
          setResult({ type: "blob", data: new Blob([text], { type: "text/plain" }), name: files[0].name.replace(".pdf", "_ocr.txt") });
          break;
        }
        case "esign-pdf": {
          if (!signatureText.trim()) { toast.error("Enter your signature text"); setStatus("idle"); return; }
          const data = await eSignPDF(files[0], signatureText);
          setResult({ type: "single", data, name: `signed_${files[0].name}` });
          break;
        }
        case "fill-pdf-form": {
          const data = await fillPDFForm(files[0], formValues);
          setResult({ type: "single", data, name: `filled_${files[0].name}` });
          break;
        }
        case "jpg-to-png": {
          const blob = await convertImageFormat(files[0], "image/png");
          setResult({ type: "blob", data: blob, name: files[0].name.replace(/\.\w+$/, ".png") });
          break;
        }
        case "png-to-jpg": {
          const blob = await convertImageFormat(files[0], "image/jpeg");
          setResult({ type: "blob", data: blob, name: files[0].name.replace(/\.\w+$/, ".jpg") });
          break;
        }
        case "image-converter": {
          const ext = files[0].type === "image/png" ? "image/jpeg" : "image/png";
          const blob = await convertImageFormat(files[0], ext);
          const newExt = ext === "image/png" ? ".png" : ".jpg";
          setResult({ type: "blob", data: blob, name: files[0].name.replace(/\.\w+$/, newExt) });
          break;
        }
        case "image-resize": {
          const blob = await resizeImage(files[0], resizeWidth, resizeHeight);
          setResult({ type: "blob", data: blob, name: `resized_${files[0].name}` });
          break;
        }
        case "image-compress": {
          const compressed = await compressImages(files);
          const totalOriginal = compressed.reduce((s, c) => s + c.originalSize, 0);
          const totalNew = compressed.reduce((s, c) => s + c.blob.size, 0);
          if (compressed.length === 1) {
            setResult({ type: "blob", data: compressed[0].blob, name: compressed[0].name, originalSize: totalOriginal, newSize: totalNew });
          } else {
            setResult({ type: "zip", files: compressed.map(c => ({ name: c.name, data: c.blob })), zipName: "compressed_images.zip", originalSize: totalOriginal, newSize: totalNew });
          }
          break;
        }
        case "image-crop": {
          const img = new window.Image();
          img.src = URL.createObjectURL(files[0]);
          await new Promise(r => { img.onload = r; });
          const w = Math.floor(img.naturalWidth * 0.8);
          const h = Math.floor(img.naturalHeight * 0.8);
          const x = Math.floor((img.naturalWidth - w) / 2);
          const y = Math.floor((img.naturalHeight - h) / 2);
          URL.revokeObjectURL(img.src);
          const blob = await cropImage(files[0], x, y, w, h);
          setResult({ type: "blob", data: blob, name: `cropped_${files[0].name}` });
          break;
        }
        case "background-remover": {
          const blob = await removeBackground(files[0]);
          setResult({ type: "blob", data: blob, name: files[0].name.replace(/\.\w+$/, "_nobg.png") });
          break;
        }
        default:
          toast.error("This tool is not yet available");
          setStatus("idle");
          return;
      }
      setStatus("done");
      toast.success("Processing complete!");
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "An error occurred");
      setStatus("error");
    }
  };

  const handleDownload = () => {
    if (!result) return;
    if (result.type === "single") {
      downloadBlob(result.data, result.name);
    } else if (result.type === "zip") {
      downloadAsZip(result.files, result.zipName);
    } else if (result.type === "blob") {
      saveAs(result.data, result.name);
    }
  };

  if (!tool) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Navbar />
        <div className="flex flex-1 items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground">Tool Not Found</h1>
            <Link to="/" className="mt-4 inline-block text-primary hover:underline">Go back home</Link>
          </div>
        </div>
      </div>
    );
  }

  const Icon = tool.icon;
  const needsPassword = ["protect-pdf", "encrypt-pdf", "unlock-pdf", "remove-password"].includes(tool.id);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEOHead
        title={`${tool.name} — Free Online | PDFTools Pro`}
        description={`${tool.description}. Free, private, browser-based. No upload required.`}
        canonical={`https://pdftools.pro${tool.route}`}
      />
      <Navbar />

      <main className="flex-1 py-8 md:py-12">
        <div className="container mx-auto max-w-2xl px-4">
          <Link to="/" className="mb-6 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-4 w-4" /> Back to Tools
          </Link>

          <div className="mb-8 flex items-center gap-4">
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-${tool.category}`}>
              <Icon className={`h-6 w-6 icon-${tool.category}`} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">{tool.name}</h1>
              <p className="text-sm text-muted-foreground">{tool.description}</p>
            </div>
          </div>

          <FileDropZone
            onFiles={handleFiles}
            accept={acceptType}
            multiple={isMultiFile}
            files={files}
            onRemoveFile={removeFile}
          />

          {files.length > 0 && (
            <div className="mt-6 space-y-4 animate-fade-in">
              {tool.id === "rotate-pdf" && (
                <div className="flex items-center gap-3">
                  <Label className="text-sm font-medium">Rotation:</Label>
                  <div className="flex gap-2">
                    {[90, 180, 270].map(a => (
                      <button
                        key={a}
                        onClick={() => setRotateAngle(a)}
                        className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${rotateAngle === a ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"}`}
                      >
                        {a}°
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {(tool.id === "extract-pages" || tool.id === "delete-pages") && (
                <div>
                  <Label className="text-sm font-medium">
                    Pages to {tool.id === "extract-pages" ? "extract" : "delete"} (e.g., 1,3,5-8):
                  </Label>
                  <Input value={pageInput} onChange={e => setPageInput(e.target.value)} placeholder="1,3,5-8" className="mt-1.5" />
                </div>
              )}

              {tool.id === "add-watermark" && (
                <div>
                  <Label className="text-sm font-medium">Watermark Text:</Label>
                  <Input value={watermarkText} onChange={e => setWatermarkText(e.target.value)} placeholder="CONFIDENTIAL" className="mt-1.5" />
                </div>
              )}

              {needsPassword && (
                <div>
                  <Label className="text-sm font-medium">
                    {["unlock-pdf", "remove-password"].includes(tool.id) ? "Current Password:" : "Password:"}
                  </Label>
                  <Input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" className="mt-1.5" />
                </div>
              )}

              {tool.id === "esign-pdf" && (
                <div>
                  <Label className="text-sm font-medium">Your Signature (name/initials):</Label>
                  <Input value={signatureText} onChange={e => setSignatureText(e.target.value)} placeholder="John Doe" className="mt-1.5" />
                </div>
              )}

              {tool.id === "fill-pdf-form" && formFields.length > 0 && (
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Form Fields:</Label>
                  {formFields.map(field => (
                    <div key={field}>
                      <Label className="text-xs text-muted-foreground">{field}</Label>
                      <Input
                        value={formValues[field] || ""}
                        onChange={e => setFormValues(prev => ({ ...prev, [field]: e.target.value }))}
                        placeholder={`Enter ${field}`}
                        className="mt-1"
                      />
                    </div>
                  ))}
                </div>
              )}

              {tool.id === "image-resize" && (
                <div className="flex items-center gap-3">
                  <div>
                    <Label className="text-sm font-medium">Width (px):</Label>
                    <Input type="number" value={resizeWidth} onChange={e => setResizeWidth(Number(e.target.value))} className="mt-1 w-28" />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Height (px):</Label>
                    <Input type="number" value={resizeHeight} onChange={e => setResizeHeight(Number(e.target.value))} className="mt-1 w-28" />
                  </div>
                </div>
              )}

              {tool.id === "fill-pdf-form" && formFields.length === 0 && (
                <p className="text-sm text-muted-foreground">No fillable form fields detected in this PDF. The PDF will be re-saved as-is.</p>
              )}

              <div className="flex gap-3 pt-2">
                <Button
                  onClick={process}
                  disabled={status === "processing"}
                  className="flex-1 gap-2 gradient-hero text-primary-foreground border-0 shadow-hero hover:opacity-90"
                  size="lg"
                >
                  {status === "processing" ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Processing...</>
                  ) : (
                    <>{tool.name}</>
                  )}
                </Button>
              </div>

              {extractedText && (
                <div className="rounded-xl border bg-card p-4 shadow-card">
                  <Label className="text-sm font-medium">Extracted Text:</Label>
                  <pre className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap text-xs text-muted-foreground">{extractedText}</pre>
                </div>
              )}

              {status === "done" && result && (
                <div className="space-y-4 animate-scale-in">
                  <ResultPreview result={result} toolId={tool.id} />
                  
                  <div className="rounded-xl border bg-card p-6 text-center shadow-card">
                    <CheckCircle2 className="mx-auto h-10 w-10 text-tool-compress" />
                    <p className="mt-3 font-semibold text-foreground">Done!</p>
                    {result.originalSize && result.newSize && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {(result.originalSize / 1024).toFixed(0)} KB → {(result.newSize / 1024).toFixed(0)} KB
                        ({Math.round((1 - result.newSize / result.originalSize) * 100)}% smaller)
                      </p>
                    )}
                    <Button onClick={handleDownload} className="mt-4 gap-2" size="lg">
                      <Download className="h-4 w-4" /> Download
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
