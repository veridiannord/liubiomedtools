import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Link } from "react-router-dom";
import App from '../CellViability/App';

const AutoCellViabilityCalculatorPage = () => {
  return (
    <div className="min-h-screen bg-background font-generic-sans">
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
                <div className="w-10 h-10 rounded-xl bg-gradient-secondary flex items-center justify-center text-white">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h1 className="text-xl font-semibold text-foreground">Auto Cell Viability Calculator</h1>
                  <p className="text-sm text-muted-foreground">Calculate cell viability from plate readings</p>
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
