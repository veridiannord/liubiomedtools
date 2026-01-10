import { Link } from "react-router-dom";
import { ArrowLeft, Grid3x3 } from "lucide-react";
import PlatePlanner from "@/components/plate-planner/PlatePlanner";

const PlatePlannerPage = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header - Matches Navigation styling */}
      <header className="border-b bg-background/80 backdrop-blur-md border-border/50">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between h-14 px-4 sm:px-6">
            <div className="flex items-center space-x-4">
              <Link to="/tools" className="flex items-center text-muted-foreground hover:text-primary transition-colors text-sm font-medium">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Tools
              </Link>
              <div className="h-5 w-px bg-border/50" />
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-lg bg-bio-purple flex items-center justify-center text-white">
                  <Grid3x3 className="h-4 w-4" />
                </div>
                <div>
                  <h1 className="text-lg font-semibold text-foreground">Plate Planner</h1>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <PlatePlanner />
    </div>
  );
};

export default PlatePlannerPage;
