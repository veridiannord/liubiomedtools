import { Link, useLocation } from "react-router-dom";

const Navigation = () => {
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 w-full bg-background/80 backdrop-blur-md border-b border-border/50">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between h-14 px-4 sm:px-6">
          {/* Logo */}
          <Link to="/" className="text-primary hover:text-primary/80 transition-colors">
            <span className="text-lg font-semibold">LiU Biomed Tools</span>
          </Link>

          {/* Navigation Links - Discord pill style */}
          <div className="flex items-center gap-2">
            <Link
              to="/tools"
              className={`px-3 py-1.5 text-sm font-medium rounded-full transition-all ${
                isActive('/tools')
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              Tools
            </Link>
            <Link
              to="/about"
              className={`px-3 py-1.5 text-sm font-medium rounded-full transition-all ${
                isActive('/about')
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              About
            </Link>
            <Link
              to="/contact"
              className={`px-3 py-1.5 text-sm font-medium rounded-full transition-all ${
                isActive('/contact')
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              Contact
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;