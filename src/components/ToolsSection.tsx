import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { TestTube, Grid3x3, Activity, Droplets, Timer, ArrowRight, LineChart, Dna, LayoutGrid, FlaskConical, Wrench, FlaskRound } from "lucide-react";
import { MixDropletsIcon } from "@/components/ui/mix-droplets-icon";
import { EppendorfTubeIcon } from "@/components/ui/eppendorf-tube-icon";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

type Category = "all" | "dilutions" | "assay" | "general";

const categories: { id: Category; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "all", label: "All", icon: LayoutGrid },
  { id: "dilutions", label: "Dilutions", icon: EppendorfTubeIcon },
  { id: "assay", label: "Assay", icon: FlaskConical },
  { id: "general", label: "General", icon: Wrench },
];

const tools = [
  {
    title: "Serial Dilution",
    description: "Make a dilution series. Enter your factor and we'll calculate all the volumes.",
    icon: TestTube,
    color: "bg-gradient-to-br from-primary to-bio-blue",
    features: ["Dilutions"],
    users: "1.5k users",
    path: "/tools/serial-dilution-calculator",
    category: "dilutions" as Category
  },
  {
    title: "Multi-Step Dilution",
    description: "Need multiple dilution steps? Tell us where to start and where to end up.",
    icon: Droplets,
    color: "bg-gradient-to-br from-purple-500 to-pink-500",
    features: ["Dilutions"],
    users: "3.2k users",
    path: "/tools/multi-step-dilution-calculator",
    category: "dilutions" as Category
  },
  {
    title: "Curve Fitting",
    description: "Paste your standard curve data. Get your unknown concentrations back.",
    icon: LineChart,
    color: "bg-gradient-to-br from-teal-500 to-cyan-600",
    features: ["ELISA", "BCA"],
    users: "New",
    path: "/tools/standard-curve-fitter",
    category: "assay" as Category
  },
  {
    title: "Plate Planner",
    description: "Plan your microplate layout visually. 24, 96, or 384 wells.",
    icon: Grid3x3,
    color: "bg-gradient-to-br from-primary to-purple-600",
    features: ["Planning"],
    users: "2.1k users",
    path: "/tools/plate-planner",
    category: "general" as Category
  },
  {
    title: "Solution Mixing",
    description: "Mix two solutions or add powder. We'll tell you the volumes.",
    icon: FlaskRound,
    color: "bg-gradient-to-br from-teal-500 to-green-500",
    features: ["Mixing"],
    users: "New",
    path: "/tools/solution-mixtures-calculator",
    category: "dilutions" as Category
  },
  {
    title: "Cell Viability",
    description: "Paste your plate readings. Get viability percentages instantly.",
    icon: Activity,
    color: "bg-gradient-to-br from-green-500 to-emerald-600",
    features: ["Assays"],
    users: "890 users",
    path: "/tools/auto-cell-viability-calculator",
    category: "assay" as Category
  },
  {
    title: "Protocol Timer",
    description: "Set up multiple timers for step-by-step protocols. Save for next time.",
    icon: Timer,
    color: "bg-gradient-to-br from-blue-500 to-indigo-600",
    features: ["Protocols"],
    users: "4.1k users",
    path: "/tools/sequential-timer",
    category: "general" as Category
  },
  {
    title: "qPCR Normalization",
    description: "Normalize RNA concentrations for qPCR. Automatic volume calculations.",
    icon: Dna,
    color: "bg-gradient-to-br from-purple-600 to-indigo-700",
    features: ["qPCR"],
    users: "New",
    path: "/tools/qpcr-normalization",
    category: "assay" as Category
  },
  {
    title: "Mix Dilution",
    description: "Calculate volumes for multi-compound mixtures at specific ratios.",
    icon: MixDropletsIcon,
    color: "bg-gradient-to-br from-blue-600 to-cyan-600",
    features: ["Mixing"],
    users: "1.8k users",
    path: "/tools/mix-dilution-calculator",
    category: "dilutions" as Category
  }
];

const ToolsSection = () => {
  const { elementRef, isVisible } = useScrollAnimation(0.1);
  const [selectedCategory, setSelectedCategory] = useState<Category>("all");

  const filteredTools = selectedCategory === "all"
    ? tools
    : tools.filter(tool => tool.category === selectedCategory);

  return (
    <section id="tools" ref={elementRef} className="min-h-screen bg-background flex items-start px-4 sm:px-6 lg:px-8 pt-20 sm:pt-24">
      <div className="w-full h-full max-w-7xl mx-auto flex flex-col justify-start py-8">
        {/* Section Header */}
        <div className={`text-center space-y-6 mb-10 opacity-0 ${isVisible ? 'animate-slide-up' : ''}`}>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground">
            All Tools
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Pick what you need. Everything's free.
          </p>

          <div className="flex items-center justify-center gap-2 flex-wrap">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedCategory === category.id
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "bg-muted text-muted-foreground hover:text-foreground hover:bg-muted/80"
                }`}
              >
                <category.icon className="h-4 w-4" />
                <span>{category.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Tools Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8 flex-1 items-stretch">
          {filteredTools.map((tool, index) => {
            const delayClasses = [
              'animate-slide-up-delay-1',
              'animate-slide-up-delay-2',
              'animate-slide-up-delay-3',
              'animate-slide-up-delay-4',
              'animate-slide-up-delay-5',
              'animate-slide-up-delay-6',
              'animate-slide-up-delay-1',
              'animate-slide-up-delay-2'
            ];
            const delayClass = delayClasses[index] || 'animate-slide-up-delay-1';
            return (
            <Link key={index} to={tool.path} className="block">
              <Card className={`group relative overflow-hidden p-5 bg-card rounded-xl border border-border hover:border-primary/50 transition-all hover:shadow-md cursor-pointer h-full flex flex-col opacity-0 ${isVisible ? delayClass : ''}`}>
                <div className="space-y-4 flex-grow flex flex-col">
                  {/* Icon and Title */}
                  <div className="space-y-3">
                    <div className={`w-11 h-11 rounded-lg ${tool.color} flex items-center justify-center text-white`}>
                      {tool.title === "Serial Dilution" ? (
                        <div className="flex items-center justify-center gap-0">
                          <tool.icon className="h-5 w-5" />
                          <tool.icon className="h-5 w-5 -ml-2.5" />
                        </div>
                      ) : (
                        <tool.icon className="h-5 w-5" />
                      )}
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-foreground">
                        {tool.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">
                        {tool.description}
                      </p>
                    </div>
                  </div>

                  {/* Arrow at bottom */}
                  <div className="flex items-center justify-end pt-2">
                    <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </div>
                </div>
              </Card>
            </Link>
          );
          })}
        </div>
      </div>
    </section>
  );
};

export default ToolsSection;