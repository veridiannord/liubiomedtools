import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, Calculator, CircleDot } from "lucide-react";
import { TarotEyeIcon } from "@/components/ui/tarot-eye-icon";
import { Link } from "react-router-dom";
import Navigation from "./Navigation";
import SearchBar from "./SearchBar";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const HeroSection = () => {
  const { elementRef, isVisible } = useScrollAnimation(0.1);

  return <section ref={elementRef} className="min-h-screen w-full bg-white flex flex-col pt-14 sm:pt-16">
      <Navigation />
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 lg:gap-16 items-center w-full px-8 sm:px-12 lg:px-16 py-8 md:py-12">
          {/* Left Column - Main Content */}
          <div className="w-full flex flex-col justify-center space-y-6 md:space-y-8 order-2 lg:order-1">

            {/* Main Heading */}
            <div className={`space-y-4 md:space-y-6 opacity-0 ${isVisible ? 'animate-slide-up' : ''}`}>
              <h1 className="heading-xl text-foreground leading-tight">
                Spend more time on biology.
                <br />
                Less time on computers.
              </h1>
              <p className="body-lg text-muted-foreground max-w-xl leading-relaxed">
                Most of our time as biology students isn't spent doing biology. It's spent on computers cleaning data, running analyses, fixing small but annoying problems that get in the way of experiments.
                <br /><br />
                LiU Biomed Tools exists to take some of that weight off, so you can spend more time doing the part you actually care about.
              </p>
            </div>

            {/* CTA Buttons */}
            <div className={`flex gap-4 flex-wrap opacity-0 ${isVisible ? 'animate-slide-up-delay-1' : ''}`}>
              <Link to="/tools">
                <Button className="btn-primary">
                  Browse Tools
                </Button>
              </Link>
              <Link to="/about">
                <Button className="btn-secondary">
                  About Us
                </Button>
              </Link>
            </div>

            {/* Search Bar */}
            <div className={`opacity-0 ${isVisible ? 'animate-slide-up-delay-2' : ''}`}>
              <SearchBar />
            </div>
          </div>

          {/* Right Column - Cards Grid */}
          <div className="w-full flex flex-col justify-center order-1 lg:order-2">
            <div className="grid grid-cols-2 gap-3 md:gap-4" style={{ gridAutoRows: 'minmax(0, 1fr)' }}>
              {/* Main Feature Card - Top, spans full width */}
              <Link to="/tools" className="col-span-2 block hover:scale-[1.02] transition-transform duration-300" style={{ gridRow: 'span 2' }}>
                <Card className={`h-full p-6 md:p-8 bg-gradient-to-br from-primary to-bio-blue border-0 flex flex-col justify-between rounded-xl relative overflow-hidden opacity-0 cursor-pointer shadow-lg hover:shadow-xl transition-shadow duration-300 ${isVisible ? 'animate-slide-up-delay-3' : ''}`}>
                  <div className="space-y-4 flex-1 relative z-10">
                    <Calculator className="w-8 h-8 text-white/90" />
                    <div className="flex items-start justify-between">
                      <h3 className="text-2xl md:text-3xl font-semibold text-white leading-tight flex-1 pr-2">
                        All Your Lab Calculators
                      </h3>
                      <ArrowRight className="h-6 w-6 text-white/80 flex-shrink-0" />
                    </div>
                  </div>
                  <div className="relative z-10">
                    <p className="text-white/90 text-base md:text-lg">
                      Dilutions, curve fitting, plate planning. No more manual calculations or Excel headaches.
                    </p>
                  </div>
                </Card>
              </Link>

              {/* Tarot Card - Bottom Left */}
              <Link to="/tarot" className={`col-span-1 opacity-0 ${isVisible ? 'animate-slide-up-delay-4' : ''}`}>
                <Card className="h-full p-4 md:p-6 bg-gradient-to-br from-purple-600 to-indigo-700 border-0 flex flex-col justify-end rounded-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer shadow-md hover:shadow-lg">
                  <div className="space-y-3">
                    <TarotEyeIcon className="w-7 h-7 text-white/90" />
                    <div>
                      <h4 className="text-lg font-semibold text-white leading-tight">
                        Tarot
                      </h4>
                      <p className="text-sm text-white/80 mt-1.5">
                        Need a break?
                      </p>
                    </div>
                  </div>
                </Card>
              </Link>

              {/* Lucky Wheel Card - Bottom Right */}
              <Link to="/lucky-wheel" className={`col-span-1 opacity-0 ${isVisible ? 'animate-slide-up-delay-5' : ''}`}>
                <Card className="h-full p-4 md:p-6 bg-gradient-to-br from-teal-500 to-cyan-600 border-0 flex flex-col justify-end rounded-xl hover:scale-[1.02] transition-all duration-300 cursor-pointer shadow-md hover:shadow-lg">
                  <div className="space-y-3">
                    <CircleDot className="w-7 h-7 text-white/90" />
                    <div>
                      <h4 className="text-lg font-semibold text-white leading-tight">Lucky Wheel</h4>
                      <p className="text-sm text-white/80 mt-1.5">
                        Spin for an amino acid
                      </p>
                    </div>
                  </div>
                </Card>
              </Link>
            </div>
          </div>
      </div>
    </section>;
};
export default HeroSection;