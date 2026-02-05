import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import Navigation from "./Navigation";
import SearchBar from "./SearchBar";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const HeroSection = () => {
  const { elementRef, isVisible } = useScrollAnimation(0.1);

  return (
    <section ref={elementRef} className="min-h-screen w-full bg-white flex flex-col pt-14 sm:pt-16">
      <Navigation />
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 lg:gap-16 items-center w-full px-6 sm:px-12 lg:px-16 py-8 md:py-12">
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

        {/* Right Column - Hero Image */}
        <div className={`w-full flex items-center justify-center order-1 lg:order-2 opacity-0 ${isVisible ? 'animate-slide-up-delay-3' : ''}`}>
          <div className="relative w-full max-w-lg lg:max-w-xl">
            <img
              src="/hero-background.png"
              alt="Scientists analyzing data with robotic lab equipment"
              className="w-full h-auto object-contain"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;