import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import Navigation from "@/components/Navigation";
import FooterSection from "@/components/FooterSection";

const AboutPage = () => {
  const { elementRef, isVisible } = useScrollAnimation(0.1);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="pt-20">
        <section
          ref={elementRef}
          className="py-12 sm:py-16"
        >
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className={`mb-12 opacity-0 ${isVisible ? 'animate-slide-up' : ''}`}>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
                About Us
              </h1>
              <p className="text-lg text-muted-foreground">
                Two biomedical students who got tired of doing math by hand.
              </p>
            </div>

            <div className={`space-y-6 opacity-0 ${isVisible ? 'animate-slide-up-delay-1' : ''}`}>
              <div className="space-y-4 text-base leading-relaxed text-muted-foreground">
                <p>
                  We're biomedical students at Linköping University. During our lab work, we kept running into the same annoying calculations—serial dilutions, curve fitting, plate planning.
                </p>
                <p>
                  Excel works, but it's clunky. You have to remember formulas, set up templates, and hope you didn't make a typo. After messing up one too many dilution series, we decided to build something better.
                </p>
                <p>
                  These tools do exactly what they say they do. No hidden features, no premium tiers, no signup walls. Just straightforward calculators that get you back to actual lab work faster.
                </p>
                <p>
                  We made this for ourselves first, but figured other students might find it useful too. If it saves you even five minutes of frustration, we're happy.
                </p>
              </div>

              <div className={`border-l-4 border-primary pl-4 py-2 mt-8 opacity-0 ${isVisible ? 'animate-slide-up-delay-2' : ''}`}>
                <p className="text-sm text-muted-foreground italic">
                  "I just want my dilutions calculated so I can get back to the experiment."
                  <br />
                  <span className="text-xs">— Basically our entire philosophy</span>
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <FooterSection />
    </div>
  );
};

export default AboutPage;
