import { Link } from "react-router-dom";
import { Tool, ToolCategory } from "@/lib/tools-data";
import { Badge } from "@/components/ui/badge";

interface ToolCardProps {
  tool: Tool;
}

const categoryClass: Record<ToolCategory, { card: string; icon: string; bg: string }> = {
  convert: { card: "tool-card-convert", icon: "icon-convert", bg: "bg-convert" },
  edit: { card: "tool-card-edit", icon: "icon-edit", bg: "bg-edit" },
  compress: { card: "tool-card-compress", icon: "icon-compress", bg: "bg-compress" },
  security: { card: "tool-card-security", icon: "icon-security", bg: "bg-security" },
  advanced: { card: "tool-card-advanced", icon: "icon-advanced", bg: "bg-advanced" },
  image: { card: "tool-card-convert", icon: "icon-convert", bg: "bg-convert" },
};

export function ToolCard({ tool }: ToolCardProps) {
  const cls = categoryClass[tool.category];
  const Icon = tool.icon;

  const content = (
    <div className={`group relative flex flex-col gap-3 rounded-xl border bg-card p-5 shadow-card transition-all duration-200 hover:shadow-card-hover hover:-translate-y-0.5 ${cls.card} ${!tool.available ? "opacity-60" : ""}`}>
      <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${cls.bg}`}>
        <Icon className={`h-5 w-5 ${cls.icon}`} />
      </div>
      <div>
        <h3 className="font-semibold text-foreground text-sm">{tool.name}</h3>
        <p className="mt-0.5 text-xs text-muted-foreground leading-relaxed">{tool.description}</p>
      </div>
      {!tool.available && (
        <Badge variant="secondary" className="absolute right-3 top-3 text-[10px]">Coming Soon</Badge>
      )}
    </div>
  );

  if (!tool.available) return content;
  return <Link to={tool.route}>{content}</Link>;
}
