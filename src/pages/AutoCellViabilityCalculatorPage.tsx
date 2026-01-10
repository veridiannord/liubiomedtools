import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from "react-router-dom";
import App from '../CellViability/App';

const AutoCellViabilityCalculatorPage = () => {
  return (
    <div className="min-h-screen bg-background">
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
                <div className="w-8 h-8 rounded-lg bg-gradient-secondary flex items-center justify-center text-white">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-lg font-semibold text-foreground">Auto Cell Viability Calculator</h1>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <App />
    </div>
  );
};

export default AutoCellViabilityCalculatorPage;
