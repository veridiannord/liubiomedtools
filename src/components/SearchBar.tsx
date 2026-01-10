import { useState, useMemo } from "react";
import { Search, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";

const tools = [
  { title: "Serial Dilution", path: "/tools/serial-dilution-calculator", keywords: ["dilution", "serial", "series"] },
  { title: "Multi-Step Dilution", path: "/tools/multi-step-dilution-calculator", keywords: ["dilution", "multi", "step", "multiple"] },
  { title: "Curve Fitting", path: "/tools/standard-curve-fitter", keywords: ["curve", "fitting", "elisa", "bca", "standard"] },
  { title: "Plate Planner", path: "/tools/plate-planner", keywords: ["plate", "planner", "layout", "microplate", "well"] },
  { title: "Solution Mixing", path: "/tools/solution-mixtures-calculator", keywords: ["solution", "mixing", "mix", "powder"] },
  { title: "Cell Viability", path: "/tools/auto-cell-viability-calculator", keywords: ["cell", "viability", "toxicity", "assay"] },
  { title: "Protocol Timer", path: "/tools/sequential-timer", keywords: ["timer", "protocol", "sequential", "countdown"] },
  { title: "qPCR Normalization", path: "/tools/qpcr-normalization", keywords: ["qpcr", "normalization", "rna", "concentration"] },
  { title: "Mix Dilution", path: "/tools/mix-dilution-calculator", keywords: ["mix", "dilution", "compound", "mixture", "ratio"] }
];

const SearchBar = () => {
  const [query, setQuery] = useState("");
  const [isFocused, setIsFocused] = useState(false);

  const filteredTools = useMemo(() => {
    if (!query.trim()) return [];

    const searchTerm = query.toLowerCase();
    return tools.filter(tool =>
      tool.title.toLowerCase().includes(searchTerm) ||
      tool.keywords.some(keyword => keyword.includes(searchTerm))
    ).slice(0, 5);
  }, [query]);

  return (
    <div className="relative w-full max-w-md z-50">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          placeholder="Search tools..."
          className="w-full pl-10 pr-4 py-2.5 bg-background border border-border rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
        />
      </div>

      {/* Search Results Dropdown */}
      {isFocused && filteredTools.length > 0 && (
        <Card className="absolute top-full mt-2 w-full border border-border shadow-lg rounded-xl overflow-hidden z-50">
          <div className="max-h-80 overflow-y-auto">
            {filteredTools.map((tool, index) => (
              <Link
                key={index}
                to={tool.path}
                className="flex items-center justify-between px-4 py-3 hover:bg-muted transition-colors group"
              >
                <span className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                  {tool.title}
                </span>
                <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
              </Link>
            ))}
          </div>
        </Card>
      )}

      {/* No Results */}
      {isFocused && query.trim() && filteredTools.length === 0 && (
        <Card className="absolute top-full mt-2 w-full border border-border shadow-lg rounded-xl overflow-hidden z-50">
          <div className="px-4 py-3 text-sm text-muted-foreground text-center">
            No tools found for "{query}"
          </div>
        </Card>
      )}
    </div>
  );
};

export default SearchBar;
