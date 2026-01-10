import { Linkedin, Instagram, Facebook, Camera, QrCode, Printer, Link } from 'lucide-react';
import XIcon from './ui/x-icon';
import RedditIcon from './ui/reddit-icon';

interface SocialMediaCardProps {
  title?: string;
  location?: string;
}

const SocialMediaCard = ({ 
  title = "Follow us on social media", 
  location = "CellMate Lab" 
}: SocialMediaCardProps) => {
  
  const socialButtons = [
    { icon: XIcon, gradient: 'bg-black', shadow: 'shadow-social-x', label: 'X (Twitter)' },
    { icon: Linkedin, gradient: 'bg-gradient-linkedin', shadow: 'shadow-social-linkedin', label: 'LinkedIn' },
    { icon: Instagram, gradient: 'bg-gradient-instagram', shadow: 'shadow-social-instagram', label: 'Instagram' },
    { icon: Facebook, gradient: 'bg-gradient-facebook', shadow: 'shadow-social-facebook', label: 'Facebook' },
  ];

  const actionButtons = [
    { icon: Camera, label: 'Screen' },
    { icon: QrCode, label: 'QR Code' },
    { icon: Printer, label: 'Print' },
    { icon: Link, label: 'Link' },
  ];

  return (
    <div className="w-full max-w-sm mx-auto bg-white rounded-3xl shadow-lg p-8">
      {/* Header */}
      <div className="text-center mb-6">
        <p className="text-lg text-gray-500 mb-2 font-medium">{title}</p>
        <h1 className="text-2xl font-bold text-gray-900 leading-tight">{location}</h1>
      </div>

      {/* Social Media Buttons */}
      <div className="flex justify-center items-center gap-4 mb-8">
        {socialButtons.map((button, index) => (
          <button
            key={index}
            className={`${button.gradient} ${button.shadow} w-12 h-12 aspect-square rounded-full flex items-center justify-center hover:scale-105 transition-transform duration-200 shrink-0`}
            aria-label={button.label}
          >
            <button.icon className="w-6 h-6 text-white" />
          </button>
        ))}
        
        {/* Reddit button */}
        <button
          className="bg-gradient-reddit shadow-social-reddit w-12 h-12 aspect-square rounded-full flex items-center justify-center hover:scale-105 transition-transform duration-200 shrink-0"
          aria-label="Reddit"
        >
          <RedditIcon className="w-6 h-6 text-white" />
        </button>
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between items-center">
        {actionButtons.map((button, index) => (
          <button
            key={index}
            className="flex flex-col items-center gap-2 p-2 hover:bg-gray-50 rounded-lg transition-colors duration-200"
            aria-label={button.label}
          >
            <div className="w-10 h-10 flex items-center justify-center">
              <button.icon className="w-6 h-6 text-gray-600" />
            </div>
            <span className="text-sm text-gray-700 font-medium">{button.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default SocialMediaCard;