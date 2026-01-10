const FooterSection = () => {
  return (
    <section className="bg-muted/30 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Company Info */}
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-3">LiU Biomed Tools</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Free calculators for lab work. Made by two biomedical students at Linköping University.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold text-foreground mb-3">Navigate</h4>
            <ul className="space-y-1.5">
              <li>
                <a href="/tools" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  All Tools
                </a>
              </li>
              <li>
                <a href="/about" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  About
                </a>
              </li>
              <li>
                <a href="/contact" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Tools */}
          <div>
            <h4 className="text-lg font-semibold text-foreground mb-3">Popular Tools</h4>
            <ul className="space-y-1.5">
              <li>
                <a href="/tools/serial-dilution-calculator" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Serial Dilution
                </a>
              </li>
              <li>
                <a href="/tools/standard-curve-fitter" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Curve Fitting
                </a>
              </li>
              <li>
                <a href="/tools/plate-planner" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Plate Planner
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom section */}
        <div className="border-t border-border mt-10 pt-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
            <p className="text-xs text-muted-foreground">
              © 2025 LiU Biomed Tools. Made by students at Linköping University.
            </p>
            <p className="text-xs text-muted-foreground">
              Always free to use
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FooterSection;