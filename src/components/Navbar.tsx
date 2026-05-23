import { Link } from "react-router-dom";
import { FileText } from "lucide-react";

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-hero">
            <FileText className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-lg font-bold text-foreground">PDFTools <span className="text-primary">Pro</span></span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          <Link to="/#tools" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            All Tools
          </Link>
          <Link to="/#convert" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Convert
          </Link>
          <Link to="/#edit" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Edit
          </Link>
          <Link to="/#compress" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
            Compress
          </Link>
        </nav>
      </div>
    </header>
  );
}
