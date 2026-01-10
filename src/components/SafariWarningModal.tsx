import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";

interface SafariWarningModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const SafariWarningModal = ({ open, onOpenChange }: SafariWarningModalProps) => {
  const handleCopyURL = async () => {
    const currentURL = window.location.href;
    try {
      await navigator.clipboard.writeText(currentURL);
      toast.success("URL copied to clipboard! Paste it in Chrome to continue.");
      onOpenChange(false);
    } catch (err) {
      toast.error("Failed to copy. Please manually copy the URL from your address bar.");
    }
  };

  const handleContinue = () => {
    onOpenChange(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Browser Compatibility Notice</AlertDialogTitle>
          <AlertDialogDescription className="space-y-2">
            <p>This website has not yet been optimized for Safari. For a better experience, please visit in Google Chrome.</p>
            <p className="text-xs font-mono bg-muted p-2 rounded break-all mt-2">
              {typeof window !== 'undefined' ? window.location.href : ''}
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleContinue} className="px-6">
            Continue in Safari
          </AlertDialogCancel>
          <AlertDialogAction onClick={handleCopyURL} className="px-6">
            Copy URL for Chrome
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
