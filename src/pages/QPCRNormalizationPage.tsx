import { Link } from "react-router-dom";
import { ArrowLeft, Dna } from "lucide-react";
import QPCRNormalizationApp from "@/components/qpcr/QPCRNormalizationApp";

const QPCRNormalizationPage = () => {
  return (
    <div className="min-h-screen bg-background font-generic-sans">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link to="/tools" className="flex items-center text-muted-foreground hover:text-primary transition-colors">
                <ArrowLeft className="h-5 w-5 mr-2" />
                Back to Tools
              </Link>
              <div className="h-6 w-px bg-border" />
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-bio-purple flex items-center justify-center text-white">
                  <Dna className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold text-foreground">qPCR Normalization</h1>
                  <p className="text-sm text-muted-foreground">Generate per-sample dilution plans from RNA concentrations</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <QPCRNormalizationApp />
    </div>
  );
};

export default QPCRNormalizationPage;
