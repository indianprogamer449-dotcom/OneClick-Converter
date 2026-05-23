import { FileText } from "lucide-react";
import { Link } from "react-router-dom";

export function Footer() {
  return (
    <footer className="border-t bg-muted/30 py-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center gap-4 text-center">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg gradient-hero">
              <FileText className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">PDFTools <span className="text-primary">Pro</span></span>
          </Link>
          <p className="max-w-md text-sm text-muted-foreground">
            Free online PDF tools to convert, edit, compress, and secure your documents. All processing happens in your browser — your files never leave your device.
          </p>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} PDFTools Pro. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
