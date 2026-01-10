import * as React from "react";

interface TarotEyeIconProps {
  className?: string;
}

const TarotEyeIcon = React.forwardRef<SVGSVGElement, TarotEyeIconProps>(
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
      {/* Outer eye shape */}
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z" />
      
      {/* Inner circle (iris) */}
      <circle cx="12" cy="12" r="3" />
      
      {/* Pupil */}
      <circle cx="12" cy="12" r="1" fill="currentColor" />
      
      {/* Radiating lines around the eye */}
      <path d="M12 1v2" />
      <path d="M12 21v2" />
      <path d="M4.22 4.22l1.42 1.42" />
      <path d="M18.36 18.36l1.42 1.42" />
      <path d="M0 12h2" />
      <path d="M22 12h2" />
      <path d="M4.22 19.78l1.42-1.42" />
      <path d="M18.36 5.64l1.42-1.42" />
    </svg>
  )
);

TarotEyeIcon.displayName = "TarotEyeIcon";

export { TarotEyeIcon };