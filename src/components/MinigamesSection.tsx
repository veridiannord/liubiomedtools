import { Card } from "@/components/ui/card";
import { CircleDot } from "lucide-react";
import { TarotEyeIcon } from "@/components/ui/tarot-eye-icon";
import { Link } from "react-router-dom";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const MinigamesSection = () => {
  const { elementRef, isVisible } = useScrollAnimation(0.1);

  return (
    <section ref={elementRef} className="py-16 md:py-24 px-6 sm:px-12 lg:px-16 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className={`text-center mb-12 opacity-0 ${isVisible ? 'animate-slide-up' : ''}`}>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-3">
            Take a Break
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Sometimes you just need a moment away from the lab bench
          </p>
        </div>

        <div className={`grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6 max-w-2xl mx-auto opacity-0 ${isVisible ? 'animate-slide-up-delay-1' : ''}`}>
          {/* Tarot Card */}
          <Link to="/tarot" className="block">
            <Card className="h-full p-6 md:p-8 bg-gradient-to-br from-purple-600 to-indigo-700 border-0 flex flex-col justify-between rounded-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer shadow-md hover:shadow-lg min-h-[180px]">
              <div className="space-y-4">
                <TarotEyeIcon className="w-8 h-8 text-white/90" />
                <div>
                  <h3 className="text-xl md:text-2xl font-semibold text-white leading-tight">
                    Tarot
                  </h3>
                  <p className="text-sm md:text-base text-white/80 mt-2">
                    Need a break? Draw a card and see what the universe has in store.
                  </p>
                </div>
              </div>
            </Card>
          </Link>

          {/* Lucky Wheel Card */}
          <Link to="/lucky-wheel" className="block">
            <Card className="h-full p-6 md:p-8 bg-gradient-to-br from-teal-500 to-cyan-600 border-0 flex flex-col justify-between rounded-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer shadow-md hover:shadow-lg min-h-[180px]">
              <div className="space-y-4">
                <CircleDot className="w-8 h-8 text-white/90" />
                <div>
                  <h3 className="text-xl md:text-2xl font-semibold text-white leading-tight">
                    Lucky Wheel
                  </h3>
                  <p className="text-sm md:text-base text-white/80 mt-2">
                    Spin the wheel for a random amino acid. Great for study breaks.
                  </p>
                </div>
              </div>
            </Card>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default MinigamesSection;
