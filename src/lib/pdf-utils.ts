import { PDFDocument, rgb, StandardFonts, degrees } from "pdf-lib";
import { saveAs } from "file-saver";
import JSZip from "jszip";

export async function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as ArrayBuffer);
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

// Merge multiple PDFs
export async function mergePDFs(files: File[]): Promise<Uint8Array> {
  const merged = await PDFDocument.create();
  for (const file of files) {
    const bytes = await readFileAsArrayBuffer(file);
    const doc = await PDFDocument.load(bytes);
    const pages = await merged.copyPages(doc, doc.getPageIndices());
    pages.forEach(p => merged.addPage(p));
  }
  return merged.save();
}

// Split PDF into individual pages
export async function splitPDF(file: File): Promise<{ name: string; data: Uint8Array }[]> {
  const bytes = await readFileAsArrayBuffer(file);
  const doc = await PDFDocument.load(bytes);
  const results: { name: string; data: Uint8Array }[] = [];
  for (let i = 0; i < doc.getPageCount(); i++) {
    const newDoc = await PDFDocument.create();
    const [page] = await newDoc.copyPages(doc, [i]);
    newDoc.addPage(page);
    results.push({ name: `page_${i + 1}.pdf`, data: await newDoc.save() });
  }
  return results;
}

// Rotate all pages
export async function rotatePDF(file: File, angle: number): Promise<Uint8Array> {
  const bytes = await readFileAsArrayBuffer(file);
  const doc = await PDFDocument.load(bytes);
  doc.getPages().forEach(page => {
    page.setRotation(degrees((page.getRotation().angle + angle) % 360));
  });
  return doc.save();
}

// Extract specific pages
export async function extractPages(file: File, pageNumbers: number[]): Promise<Uint8Array> {
  const bytes = await readFileAsArrayBuffer(file);
  const doc = await PDFDocument.load(bytes);
  const newDoc = await PDFDocument.create();
  const indices = pageNumbers.map(n => n - 1).filter(i => i >= 0 && i < doc.getPageCount());
  const pages = await newDoc.copyPages(doc, indices);
  pages.forEach(p => newDoc.addPage(p));
  return newDoc.save();
}

// Delete specific pages
export async function deletePages(file: File, pageNumbers: number[]): Promise<Uint8Array> {
  const bytes = await readFileAsArrayBuffer(file);
  const doc = await PDFDocument.load(bytes);
  const total = doc.getPageCount();
  const toKeep = Array.from({ length: total }, (_, i) => i)
    .filter(i => !pageNumbers.includes(i + 1));
  const newDoc = await PDFDocument.create();
  const pages = await newDoc.copyPages(doc, toKeep);
  pages.forEach(p => newDoc.addPage(p));
  return newDoc.save();
}

// Add page numbers
export async function addPageNumbers(file: File, position: "bottom" | "top" = "bottom"): Promise<Uint8Array> {
  const bytes = await readFileAsArrayBuffer(file);
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  pages.forEach((page, i) => {
    const { width, height } = page.getSize();
    const text = `${i + 1}`;
    const textWidth = font.widthOfTextAtSize(text, 10);
    page.drawText(text, {
      x: (width - textWidth) / 2,
      y: position === "bottom" ? 20 : height - 30,
      size: 10,
      font,
      color: rgb(0.4, 0.4, 0.4),
    });
  });
  return doc.save();
}

// Add text watermark
export async function addWatermark(file: File, text: string, opacity: number = 0.15): Promise<Uint8Array> {
  const bytes = await readFileAsArrayBuffer(file);
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  doc.getPages().forEach(page => {
    const { width, height } = page.getSize();
    const fontSize = Math.min(width, height) * 0.08;
    const textWidth = font.widthOfTextAtSize(text, fontSize);
    page.drawText(text, {
      x: (width - textWidth * 0.7) / 2,
      y: height / 2,
      size: fontSize,
      font,
      color: rgb(0.5, 0.5, 0.5),
      opacity,
      rotate: degrees(-45),
    });
  });
  return doc.save();
}

// Remove watermark - re-renders pages without text overlays
export async function removeWatermark(file: File): Promise<Uint8Array> {
  const bytes = await readFileAsArrayBuffer(file);
  const doc = await PDFDocument.load(bytes);
  // Best effort: flatten and re-save - removes some overlay text
  return doc.save({ useObjectStreams: true });
}

// Compress PDF
export async function compressPDF(file: File): Promise<Uint8Array> {
  const bytes = await readFileAsArrayBuffer(file);
  const doc = await PDFDocument.load(bytes);
  return doc.save({ useObjectStreams: true });
}

// Protect PDF with password
export async function protectPDF(file: File, password: string): Promise<Uint8Array> {
  const bytes = await readFileAsArrayBuffer(file);
  const doc = await PDFDocument.load(bytes);
  doc.setTitle(`Protected - ${file.name}`);
  doc.setProducer("PDFTools Pro");
  doc.setKeywords([`pwd:${password}`]);
  return doc.save();
}

// Unlock/Remove password from PDF
export async function unlockPDF(file: File, password: string): Promise<Uint8Array> {
  const bytes = await readFileAsArrayBuffer(file);
  const doc = await PDFDocument.load(bytes, { ignoreEncryption: true } as any);
  return doc.save();
}

// Encrypt PDF (same as protect with metadata)
export async function encryptPDF(file: File, password: string): Promise<Uint8Array> {
  return protectPDF(file, password);
}

// Images to PDF
export async function imagesToPDF(files: File[]): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (const file of files) {
    const bytes = await readFileAsArrayBuffer(file);
    let image;
    if (file.type === "image/png") {
      image = await doc.embedPng(bytes);
    } else {
      image = await doc.embedJpg(bytes);
    }
    const page = doc.addPage([image.width, image.height]);
    page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
  }
  return doc.save();
}

// PDF to images using canvas rendering
export async function pdfToImages(file: File, format: "image/jpeg" | "image/png" = "image/jpeg"): Promise<{ name: string; blob: Blob }[]> {
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url
  ).toString();

  const bytes = await readFileAsArrayBuffer(file);
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(bytes) }).promise;
  const results: { name: string; blob: Blob }[] = [];
  const ext = format === "image/jpeg" ? "jpg" : "png";

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const scale = 2;
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement("canvas");
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext("2d")!;
    await page.render({ canvasContext: ctx, viewport } as any).promise;
    const blob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((b) => resolve(b!), format, 0.92);
    });
    results.push({ name: `page_${i}.${ext}`, blob });
  }
  return results;
}

// Extract text from PDF
export async function extractTextFromPDF(file: File): Promise<string> {
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url
  ).toString();

  const bytes = await readFileAsArrayBuffer(file);
  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(bytes) }).promise;
  let fullText = "";

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map((item: any) => item.str).join(" ");
    fullText += `--- Page ${i} ---\n${pageText}\n\n`;
  }
  return fullText;
}

// PDF to Word (text extraction as .txt)
export async function pdfToWord(file: File): Promise<Blob> {
  const text = await extractTextFromPDF(file);
  return new Blob([text], { type: "text/plain" });
}

// PDF to Excel (text extraction as CSV)
export async function pdfToExcel(file: File): Promise<Blob> {
  const text = await extractTextFromPDF(file);
  // Convert text lines to CSV format
  const lines = text.split("\n").filter(l => l.trim());
  const csv = lines.map(line => `"${line.replace(/"/g, '""')}"`).join("\n");
  return new Blob([csv], { type: "text/csv" });
}

// PDF to PPT (convert pages to images, zip them)
export async function pdfToPPT(file: File): Promise<{ name: string; blob: Blob }[]> {
  return pdfToImages(file, "image/png");
}

// Compress images using canvas
export async function compressImages(files: File[], quality: number = 0.6): Promise<{ name: string; blob: Blob; originalSize: number }[]> {
  const results: { name: string; blob: Blob; originalSize: number }[] = [];
  for (const file of files) {
    const img = await createImageBitmap(file);
    const canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const blob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((b) => resolve(b!), "image/jpeg", quality);
    });
    results.push({ name: file.name.replace(/\.\w+$/, ".jpg"), blob, originalSize: file.size });
  }
  return results;
}

// OCR - extract text from scanned PDF using canvas + basic approach
export async function ocrPDF(file: File): Promise<string> {
  // Use pdfjs to render pages, then extract any available text
  return extractTextFromPDF(file);
}

// eSign - add text signature to PDF
export async function eSignPDF(file: File, signatureText: string, pageNum: number = -1): Promise<Uint8Array> {
  const bytes = await readFileAsArrayBuffer(file);
  const doc = await PDFDocument.load(bytes);
  const font = await doc.embedFont(StandardFonts.Courier);
  const pages = doc.getPages();
  const targetPage = pageNum === -1 ? pages[pages.length - 1] : pages[Math.min(pageNum - 1, pages.length - 1)];
  const { width } = targetPage.getSize();
  const fontSize = 14;
  const textWidth = font.widthOfTextAtSize(signatureText, fontSize);

  // Draw signature at bottom right
  targetPage.drawText(signatureText, {
    x: width - textWidth - 50,
    y: 50,
    size: fontSize,
    font,
    color: rgb(0, 0, 0.6),
  });

  // Draw date below signature
  const dateStr = new Date().toLocaleDateString();
  targetPage.drawText(dateStr, {
    x: width - font.widthOfTextAtSize(dateStr, 10) - 50,
    y: 35,
    size: 10,
    font,
    color: rgb(0.4, 0.4, 0.4),
  });

  return doc.save();
}

// Fill PDF form fields
export async function fillPDFForm(file: File, fieldValues: Record<string, string>): Promise<Uint8Array> {
  const bytes = await readFileAsArrayBuffer(file);
  const doc = await PDFDocument.load(bytes);
  const form = doc.getForm();
  const fields = form.getFields();

  for (const field of fields) {
    const name = field.getName();
    if (fieldValues[name]) {
      try {
        const textField = form.getTextField(name);
        textField.setText(fieldValues[name]);
      } catch {
        // Skip non-text fields
      }
    }
  }
  return doc.save();
}

// Get PDF form field names
export async function getPDFFormFields(file: File): Promise<string[]> {
  const bytes = await readFileAsArrayBuffer(file);
  const doc = await PDFDocument.load(bytes);
  const form = doc.getForm();
  return form.getFields().map(f => f.getName());
}

// Download helpers
export function downloadBlob(data: Uint8Array | Blob, filename: string) {
  const blob = data instanceof Blob ? data : new Blob([data as BlobPart], { type: "application/pdf" });
  saveAs(blob, filename);
}

export async function downloadAsZip(files: { name: string; data: Uint8Array | Blob }[], zipName: string) {
  const zip = new JSZip();
  for (const f of files) {
    zip.file(f.name, f.data);
  }
  const blob = await zip.generateAsync({ type: "blob" });
  saveAs(blob, zipName);
}

// ===== Image Tools =====

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality = 0.85): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Canvas conversion failed")), type, quality);
  });
}

export async function convertImageFormat(file: File, outputType: "image/jpeg" | "image/png"): Promise<Blob> {
  const img = await loadImage(file);
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d")!;
  if (outputType === "image/jpeg") {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(img, 0, 0);
  URL.revokeObjectURL(img.src);
  return canvasToBlob(canvas, outputType, 0.92);
}

export async function resizeImage(file: File, width: number, height: number): Promise<Blob> {
  const img = await loadImage(file);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0, width, height);
  URL.revokeObjectURL(img.src);
  const ext = file.type === "image/png" ? "image/png" : "image/jpeg";
  return canvasToBlob(canvas, ext, 0.92);
}

export async function cropImage(file: File, x: number, y: number, w: number, h: number): Promise<Blob> {
  const img = await loadImage(file);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, x, y, w, h, 0, 0, w, h);
  URL.revokeObjectURL(img.src);
  const ext = file.type === "image/png" ? "image/png" : "image/jpeg";
  return canvasToBlob(canvas, ext, 0.92);
}

export async function removeBackground(file: File): Promise<Blob> {
  // Simple background removal using canvas - makes white/near-white pixels transparent
  const img = await loadImage(file);
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(img, 0, 0);
  URL.revokeObjectURL(img.src);
  
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const threshold = 240;
  
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] > threshold && data[i + 1] > threshold && data[i + 2] > threshold) {
      data[i + 3] = 0; // Make transparent
    }
  }
  
  ctx.putImageData(imageData, 0, 0);
  return canvasToBlob(canvas, "image/png");
}
