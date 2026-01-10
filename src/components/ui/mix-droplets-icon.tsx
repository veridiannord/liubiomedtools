import * as React from "react";

interface MixDropletsIconProps {
  className?: string;
}

const MixDropletsIcon = React.forwardRef<SVGSVGElement, MixDropletsIconProps>(
  ({ className, ...props }, ref) => (
    <svg
      ref={ref}
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      {/* Top droplet */}
      <path d="M12 2c-1 1-3 3-3 6a3 3 0 0 0 6 0c0-3-2-5-3-6z" />
      
      {/* Bottom left droplet */}
      <path d="M7 14c-1 1-3 3-3 6a3 3 0 0 0 6 0c0-3-2-5-3-6z" />
      
      {/* Bottom right droplet */}
      <path d="M17 14c-1 1-3 3-3 6a3 3 0 0 0 6 0c0-3-2-5-3-6z" />
    </svg>
  )
);

MixDropletsIcon.displayName = "MixDropletsIcon";

export { MixDropletsIcon };