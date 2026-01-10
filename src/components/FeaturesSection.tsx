import { Card } from "@/components/ui/card";
import { Zap, Target, Calculator, Beaker } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const features = [{
  icon: Calculator,
  title: "Dilution Calculators",
  description: "Serial dilutions, multi-step protocols. Just enter your concentrations and we'll do the rest.",
  stats: "Calculators"
}, {
  icon: Beaker,
  title: "Curve Fitting",
  description: "Drop in your standard curve data. Get concentrations for your unknowns instantly.",
  stats: "Analysis"
}, {
  icon: Target,
  title: "Plate Layouts",
  description: "Plan your microplate setups visually. No more confusing Excel spreadsheets.",
  stats: "Organization"
}, {
  icon: Zap,
  title: "Always Free",
  description: "No signups, no paywalls, no BS. Just open your browser and start calculating.",
  stats: "Accessible"
}];
const FeaturesSection = () => {
  const { elementRef, isVisible } = useScrollAnimation(0.1);

  return <section id="features" ref={elementRef} className="min-h-screen flex items-center px-4 sm:px-6 lg:px-8">
      <div className="w-full h-full max-w-7xl mx-auto flex flex-col justify-center py-8">
        <div className={`text-center mb-12 sm:mb-16 opacity-0 ${isVisible ? 'animate-slide-up' : ''}`}>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            What We Built
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            The tools we wish existed when we started in the lab
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {features.map((feature, index) => {
            const delayClass = `animate-slide-up-delay-${index + 2}`;
            return (
            <Card key={index} className={`p-6 flex flex-col border border-border hover:border-primary/50 transition-all hover:shadow-md opacity-0 ${isVisible ? delayClass : ''}`}>
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/10 to-bio-blue/10 flex items-center justify-center">
                  <feature.icon className="w-5 h-5 text-primary" />
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-muted-foreground flex-grow leading-relaxed">
                {feature.description}
              </p>
            </Card>
          );
          })}
        </div>
      </div>
    </section>;
};
export default FeaturesSection;