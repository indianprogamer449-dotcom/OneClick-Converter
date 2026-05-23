import { useState, useMemo } from "react";
import { Search, Shield, Zap, Globe } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ToolCard } from "@/components/ToolCard";
import { SEOHead } from "@/components/SEOHead";
import { tools, categories, ToolCategory } from "@/lib/tools-data";
import { Input } from "@/components/ui/input";

export default function Index() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<ToolCategory | "all">("all");

  const filtered = useMemo(() => {
    let list = tools;
    if (activeCategory !== "all") list = list.filter(t => t.category === activeCategory);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(t => t.name.toLowerCase().includes(q) || t.description.toLowerCase().includes(q));
    }
    return list;
  }, [search, activeCategory]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SEOHead
        title="Free PDF & Image Tools - Convert, Compress, Resize Online"
        description="All in one PDF and image converter. Convert, compress, resize and edit files online for free. Fast and secure file conversion tools."
      />
      <Navbar />

      {/* Hero */}
      <section className="gradient-hero-soft py-16 md:py-24">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground md:text-5xl lg:text-6xl">
            OneClick {" "}
            <span className="text-primary">Converter Tools</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground md:text-lg">
            Convert PDF, JPG, PNG, Word, Excel files. Compress, resize, merge and edit — all free, fast & secure. No installation required.
          </p>
          <div className="mx-auto mt-8 flex max-w-lg items-center gap-2 rounded-xl border bg-card p-2 shadow-card">
            <Search className="ml-2 h-5 w-5 text-muted-foreground shrink-0" />
            <Input
              placeholder="Search tools... (e.g., merge, compress, convert)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border-0 bg-transparent shadow-none focus-visible:ring-0"
            />
          </div>
        </div>
      </section>

      {/* Features bar */}
      <section className="border-b bg-card py-6">
        <div className="container mx-auto flex flex-wrap items-center justify-center gap-8 px-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2"><Shield className="h-4 w-4 text-primary" /> Fast & Secure Conversion</div>
          <div className="flex items-center gap-2"><Zap className="h-4 w-4 text-primary" /> No Installation Required</div>
          <div className="flex items-center gap-2"><Globe className="h-4 w-4 text-primary" /> 100% Free Tools</div>
        </div>
      </section>

      {/* Tools */}
      <section id="tools" className="py-12 md:py-16">
        <div className="container mx-auto px-4">
          {/* Category tabs */}
          <div className="mb-8 flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveCategory("all")}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${activeCategory === "all" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}
            >
              All Tools
            </button>
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors capitalize ${activeCategory === cat.id ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground hover:bg-secondary/80"}`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground">
              No tools found matching "{search}"
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {filtered.map(tool => (
                <ToolCard key={tool.id} tool={tool} />
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
