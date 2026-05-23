import {
  FileImage, FileText, FileSpreadsheet, Presentation, Image,
  Merge, Scissors, RotateCw, FileOutput, Trash2, Hash, Droplets, EraserIcon,
  Minimize2, ImageDown, FileDown, Layers,
  Lock, Unlock, ShieldCheck, KeyRound,
  ScanText, PenTool, FormInput, ScanLine,
  ArrowLeftRight, Crop, Eraser, Maximize2,
} from "lucide-react";

export type ToolCategory = "convert" | "edit" | "compress" | "security" | "advanced" | "image";

export interface Tool {
  id: string;
  name: string;
  description: string;
  category: ToolCategory;
  icon: any;
  route: string;
  available: boolean;
}

export const tools: Tool[] = [
  // Convert
  { id: "pdf-to-jpg", name: "PDF to JPG", description: "Convert PDF pages to JPG images", category: "convert", icon: FileImage, route: "/tools/pdf-to-jpg", available: true },
  { id: "pdf-to-png", name: "PDF to PNG", description: "Convert PDF pages to PNG images", category: "convert", icon: FileImage, route: "/tools/pdf-to-png", available: true },
  { id: "pdf-to-word", name: "PDF to Word", description: "Extract text from PDF as Word document", category: "convert", icon: FileText, route: "/tools/pdf-to-word", available: true },
  { id: "pdf-to-excel", name: "PDF to Excel", description: "Extract PDF content as CSV spreadsheet", category: "convert", icon: FileSpreadsheet, route: "/tools/pdf-to-excel", available: true },
  { id: "pdf-to-ppt", name: "PDF to PowerPoint", description: "Convert PDF pages to images for presentation", category: "convert", icon: Presentation, route: "/tools/pdf-to-ppt", available: true },
  { id: "jpg-to-pdf", name: "JPG to PDF", description: "Convert JPG images to PDF", category: "convert", icon: Image, route: "/tools/jpg-to-pdf", available: true },
  { id: "png-to-pdf", name: "PNG to PDF", description: "Convert PNG images to PDF", category: "convert", icon: Image, route: "/tools/png-to-pdf", available: true },
  { id: "images-to-pdf", name: "Images to PDF", description: "Combine multiple images into one PDF", category: "convert", icon: Layers, route: "/tools/images-to-pdf", available: true },

  // Edit
  { id: "merge-pdf", name: "Merge PDF", description: "Combine multiple PDFs into one", category: "edit", icon: Merge, route: "/tools/merge-pdf", available: true },
  { id: "split-pdf", name: "Split PDF", description: "Split PDF into multiple files", category: "edit", icon: Scissors, route: "/tools/split-pdf", available: true },
  { id: "rotate-pdf", name: "Rotate PDF", description: "Rotate PDF pages", category: "edit", icon: RotateCw, route: "/tools/rotate-pdf", available: true },
  { id: "extract-pages", name: "Extract Pages", description: "Extract specific pages from PDF", category: "edit", icon: FileOutput, route: "/tools/extract-pages", available: true },
  { id: "delete-pages", name: "Delete Pages", description: "Remove pages from PDF", category: "edit", icon: Trash2, route: "/tools/delete-pages", available: true },
  { id: "add-page-numbers", name: "Add Page Numbers", description: "Add page numbers to PDF", category: "edit", icon: Hash, route: "/tools/add-page-numbers", available: true },
  { id: "add-watermark", name: "Add Watermark", description: "Add text watermark to PDF", category: "edit", icon: Droplets, route: "/tools/add-watermark", available: true },
  { id: "remove-watermark", name: "Remove Watermark", description: "Attempt to remove text watermarks from PDF", category: "edit", icon: EraserIcon, route: "/tools/remove-watermark", available: true },

  // Compress
  { id: "compress-pdf", name: "Compress PDF", description: "Reduce PDF file size", category: "compress", icon: Minimize2, route: "/tools/compress-pdf", available: true },
  { id: "compress-images", name: "Compress Images", description: "Reduce image file sizes", category: "compress", icon: ImageDown, route: "/tools/compress-images", available: true },
  { id: "reduce-file-size", name: "Reduce File Size", description: "Optimize PDF for smaller size", category: "compress", icon: FileDown, route: "/tools/reduce-file-size", available: true },

  // Security
  { id: "protect-pdf", name: "Protect PDF", description: "Add password protection to PDF", category: "security", icon: Lock, route: "/tools/protect-pdf", available: true },
  { id: "unlock-pdf", name: "Unlock PDF", description: "Remove password from PDF", category: "security", icon: Unlock, route: "/tools/unlock-pdf", available: true },
  { id: "encrypt-pdf", name: "Encrypt PDF", description: "Encrypt PDF with strong security", category: "security", icon: ShieldCheck, route: "/tools/encrypt-pdf", available: true },
  { id: "remove-password", name: "Remove Password", description: "Remove PDF password protection", category: "security", icon: KeyRound, route: "/tools/remove-password", available: true },

  // Advanced
  { id: "ocr-pdf", name: "OCR PDF", description: "Extract text from scanned PDFs", category: "advanced", icon: ScanText, route: "/tools/ocr-pdf", available: true },
  { id: "esign-pdf", name: "eSign PDF", description: "Add text signature to PDF", category: "advanced", icon: PenTool, route: "/tools/esign-pdf", available: true },
  { id: "fill-pdf-form", name: "Fill PDF Form", description: "Fill out PDF form fields", category: "advanced", icon: FormInput, route: "/tools/fill-pdf-form", available: true },
  { id: "scan-to-pdf", name: "Scan to PDF", description: "Convert scanned images to PDF", category: "advanced", icon: ScanLine, route: "/tools/scan-to-pdf", available: true },

  // Image Tools
  { id: "jpg-to-png", name: "JPG to PNG", description: "Convert JPG images to PNG format", category: "image", icon: ArrowLeftRight, route: "/tools/jpg-to-png", available: true },
  { id: "png-to-jpg", name: "PNG to JPG", description: "Convert PNG images to JPG format", category: "image", icon: ArrowLeftRight, route: "/tools/png-to-jpg", available: true },
  { id: "image-resize", name: "Image Resize", description: "Resize images to any dimensions", category: "image", icon: Maximize2, route: "/tools/image-resize", available: true },
  { id: "image-compress", name: "Image Compress", description: "Compress images to reduce file size", category: "image", icon: ImageDown, route: "/tools/image-compress", available: true },
  { id: "image-crop", name: "Image Crop", description: "Crop images to desired size", category: "image", icon: Crop, route: "/tools/image-crop", available: true },
  { id: "background-remover", name: "Background Remover", description: "Remove background from images", category: "image", icon: Eraser, route: "/tools/background-remover", available: true },
  { id: "image-converter", name: "Image Converter", description: "Convert between image formats", category: "image", icon: ArrowLeftRight, route: "/tools/image-converter", available: true },
];

export const categories: { id: ToolCategory; name: string; description: string }[] = [
  { id: "convert", name: "Convert", description: "Convert PDFs to other formats and vice versa" },
  { id: "edit", name: "Edit", description: "Modify, merge, split, and organize PDF pages" },
  { id: "compress", name: "Compress", description: "Reduce file sizes while maintaining quality" },
  { id: "security", name: "Security", description: "Protect and encrypt your PDF documents" },
  { id: "advanced", name: "Advanced", description: "OCR, eSign, form filling and more" },
  { id: "image", name: "Image Tools", description: "Convert, resize, compress and edit images" },
];

export function getToolsByCategory(category: ToolCategory): Tool[] {
  return tools.filter(t => t.category === category);
}

export function getToolById(id: string): Tool | undefined {
  return tools.find(t => t.id === id);
}
