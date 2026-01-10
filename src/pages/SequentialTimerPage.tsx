import { useState, useEffect, useRef } from 'react';
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Play, Pause, RefreshCw, Volume2, Save, ChevronDown, ChevronUp, X, Trash2, Music, ArrowLeft, Eye } from 'lucide-react';
import { Link } from "react-router-dom";
import { useTheme } from "next-themes"
import { Toaster as Sonner, toast } from "sonner"
import * as React from "react"
import * as ToastPrimitives from "@radix-ui/react-toast"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"
import { cva, type VariantProps } from "class-variance-authority"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

const queryClient = new QueryClient();

// Utility function (from lib/utils.ts)
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Toast hook constants and types (from hooks/use-toast.ts)
const TOAST_LIMIT = 1
const TOAST_REMOVE_DELAY = 1000000

type ToasterToast = {
  id: string
  title?: React.ReactNode
  description?: React.ReactNode
  action?: React.ReactElement
  open?: boolean
  onOpenChange?: (open: boolean) => void
  variant?: 'default' | 'destructive'
}

const actionTypes = {
  ADD_TOAST: "ADD_TOAST",
  UPDATE_TOAST: "UPDATE_TOAST",
  DISMISS_TOAST: "DISMISS_TOAST",
  REMOVE_TOAST: "REMOVE_TOAST",
} as const

let count = 0

function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER
  return count.toString()
}

type ActionType = typeof actionTypes

type Action =
  | {
      type: ActionType["ADD_TOAST"]
      toast: ToasterToast
    }
  | {
      type: ActionType["UPDATE_TOAST"]
      toast: Partial<ToasterToast>
    }
  | {
      type: ActionType["DISMISS_TOAST"]
      toastId?: ToasterToast["id"]
    }
  | {
      type: ActionType["REMOVE_TOAST"]
      toastId?: ToasterToast["id"]
    }

interface State {
  toasts: ToasterToast[]
}

const toastTimeouts = new Map<string, ReturnType<typeof setTimeout>>()

const addToRemoveQueue = (toastId: string) => {
  if (toastTimeouts.has(toastId)) {
    return
  }

  const timeout = setTimeout(() => {
    toastTimeouts.delete(toastId)
    dispatch({
      type: "REMOVE_TOAST",
      toastId: toastId,
    })
  }, TOAST_REMOVE_DELAY)

  toastTimeouts.set(toastId, timeout)
}

export const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case "ADD_TOAST":
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT),
      }

    case "UPDATE_TOAST":
      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === action.toast.id ? { ...t, ...action.toast } : t
        ),
      }

    case "DISMISS_TOAST": {
      const { toastId } = action

      if (toastId) {
        addToRemoveQueue(toastId)
      } else {
        state.toasts.forEach((toast) => {
          addToRemoveQueue(toast.id)
        })
      }

      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === toastId || toastId === undefined
            ? {
                ...t,
                open: false,
              }
            : t
        ),
      }
    }
    case "REMOVE_TOAST":
      if (action.toastId === undefined) {
        return {
          ...state,
          toasts: [],
        }
      }
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.toastId),
      }
  }
}

const listeners: Array<(state: State) => void> = []

let memoryState: State = { toasts: [] }

function dispatch(action: Action) {
  memoryState = reducer(memoryState, action)
  listeners.forEach((listener) => {
    listener(memoryState)
  })
}

type Toast = Omit<ToasterToast, "id">

function toastFunction({ ...props }: Toast) {
  const id = genId()

  const update = (props: ToasterToast) =>
    dispatch({
      type: "UPDATE_TOAST",
      toast: { ...props, id },
    })
  const dismiss = () => dispatch({ type: "DISMISS_TOAST", toastId: id })

  dispatch({
    type: "ADD_TOAST",
    toast: {
      ...props,
      id,
      open: true,
      onOpenChange: (open) => {
        if (!open) dismiss()
      },
    },
  })

  return {
    id: id,
    dismiss,
    update,
  }
}

function useToast() {
  const [state, setState] = React.useState<State>(memoryState)

  React.useEffect(() => {
    listeners.push(setState)
    return () => {
      const index = listeners.indexOf(setState)
      if (index > -1) {
        listeners.splice(index, 1)
      }
    }
  }, [state])

  return {
    ...state,
    toast: toastFunction,
    dismiss: (toastId?: string) => dispatch({ type: "DISMISS_TOAST", toastId }),
  }
}

// Mobile hook (from hooks/use-mobile.tsx)
const MOBILE_BREAKPOINT = 768

export function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState<boolean | undefined>(undefined)

  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`)
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    }
    mql.addEventListener("change", onChange)
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT)
    return () => mql.removeEventListener("change", onChange)
  }, [])

  return !!isMobile
}

// Toast UI Components (from components/ui/toast.tsx)
const ToastProvider = ToastPrimitives.Provider

const ToastViewport = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Viewport>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Viewport
    ref={ref}
    className={cn(
      "fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]",
      className
    )}
    {...props}
  />
))
ToastViewport.displayName = ToastPrimitives.Viewport.displayName

const toastVariants = cva(
  "group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full",
  {
    variants: {
      variant: {
        default: "border bg-background text-foreground",
        destructive:
          "destructive group border-destructive bg-destructive text-destructive-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

const Toast = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Root>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Root> &
    VariantProps<typeof toastVariants>
>(({ className, variant, ...props }, ref) => {
  return (
    <ToastPrimitives.Root
      ref={ref}
      className={cn(toastVariants({ variant }), className)}
      {...props}
    />
  )
})
Toast.displayName = ToastPrimitives.Root.displayName

const ToastAction = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Action>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Action>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Action
    ref={ref}
    className={cn(
      "inline-flex h-8 shrink-0 items-center justify-center rounded-md border bg-transparent px-3 text-sm font-medium ring-offset-background transition-colors hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 group-[.destructive]:border-muted/40 group-[.destructive]:hover:border-destructive/30 group-[.destructive]:hover:bg-destructive group-[.destructive]:hover:text-destructive-foreground group-[.destructive]:focus:ring-destructive",
      className
    )}
    {...props}
  />
))
ToastAction.displayName = ToastPrimitives.Action.displayName

const ToastClose = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Close>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Close>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Close
    ref={ref}
    className={cn(
      "absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-0 transition-opacity hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100 group-[.destructive]:text-red-300 group-[.destructive]:hover:text-red-50 group-[.destructive]:focus:ring-red-400 group-[.destructive]:focus:ring-red-600",
      className
    )}
    toast-close=""
    {...props}
  >
    <X className="h-4 w-4" />
  </ToastPrimitives.Close>
))
ToastClose.displayName = ToastPrimitives.Close.displayName

const ToastTitle = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Title>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Title>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Title
    ref={ref}
    className={cn("text-sm font-semibold", className)}
    {...props}
  />
))
ToastTitle.displayName = ToastPrimitives.Title.displayName

const ToastDescription = React.forwardRef<
  React.ElementRef<typeof ToastPrimitives.Description>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitives.Description>
>(({ className, ...props }, ref) => (
  <ToastPrimitives.Description
    ref={ref}
    className={cn("text-sm opacity-90", className)}
    {...props}
  />
))
ToastDescription.displayName = ToastPrimitives.Description.displayName

type ToastProps = React.ComponentPropsWithoutRef<typeof Toast>

type ToastActionElement = React.ReactElement<typeof ToastAction>

// Toaster Component (from components/ui/toaster.tsx)
export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, ...props }) {
        return (
          <Toast key={id} {...props}>
            <div className="grid gap-1">
              {title && <ToastTitle>{title}</ToastTitle>}
              {description && (
                <ToastDescription>{description}</ToastDescription>
              )}
            </div>
            {action}
            <ToastClose />
          </Toast>
        )
      })}
      <ToastViewport />
    </ToastProvider>
  )
}

// Sonner Component (from components/ui/sonner.tsx)
type ToasterProps = React.ComponentProps<typeof Sonner>

const SonnerToaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-muted-foreground",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton:
            "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
        },
      }}
      {...props}
    />
  )
}

// Tooltip Components (from components/ui/tooltip.tsx)
const TooltipProvider = TooltipPrimitive.Provider

const Tooltip = TooltipPrimitive.Root

const TooltipTrigger = TooltipPrimitive.Trigger

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => (
  <TooltipPrimitive.Content
    ref={ref}
    sideOffset={sideOffset}
    className={cn(
      "z-50 overflow-hidden rounded-md border bg-popover px-3 py-1.5 text-sm text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
      className
    )}
    {...props}
  />
))
TooltipContent.displayName = TooltipPrimitive.Content.displayName

// Timer Application Types
interface TimerStep {
  id: number;
  name: string;
  duration: number;
  isGap?: boolean;
}

interface Preset {
  id: number;
  name: string;
  steps: TimerStep[];
}

// Storage utilities
const STORAGE_KEY = 'timer-presets';

function loadPresetsFromStorage(): Preset[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Error loading presets from storage:', error);
    return [];
  }
}

function savePresetsToStorage(presets: Preset[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(presets));
  } catch (error) {
    console.error('Error saving presets to storage:', error);
  }
}

// Audio utilities
const createLabTimerBeeps = () => {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const buffer = audioContext.createBuffer(1, audioContext.sampleRate * 2, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  
  // Create four quick beeps (slightly less sharp)
  const beepDuration = 0.08; // 80ms per beep (shorter)
  const beepGap = 0.04; // 40ms gap between beeps (tighter)
  const frequency = 1050; // 1.05kHz frequency (slightly lower for less sharpness)
  
  for (let beep = 0; beep < 4; beep++) {
    const startSample = Math.floor((beep * (beepDuration + beepGap)) * audioContext.sampleRate);
    const endSample = Math.floor(startSample + (beepDuration * audioContext.sampleRate));
    
    for (let i = startSample; i < endSample && i < data.length; i++) {
      const t = (i - startSample) / audioContext.sampleRate;
      // Mix square wave with sine wave for less sharpness
      const phase = (2 * Math.PI * frequency * t) % (2 * Math.PI);
      const squareWave = phase < Math.PI ? 1 : -1;
      const sineWave = Math.sin(2 * Math.PI * frequency * t);
      const mixedWave = squareWave * 0.7 + sineWave * 0.3; // 70% square, 30% sine for softer sound
      
      // Slightly longer fade for softer attack/release
      const fadeTime = 0.008; // 8ms fade
      let envelope = 1;
      if (t < fadeTime) {
        envelope = t / fadeTime;
      } else if (t > beepDuration - fadeTime) {
        envelope = (beepDuration - t) / fadeTime;
      }
      
      data[i] = mixedWave * envelope * 0.35; // Slightly lower volume
    }
  }
  
  // Create a data URL for the audio
  const wav = audioBufferToWav(buffer);
  const blob = new Blob([wav], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
};

const audioBufferToWav = (buffer: AudioBuffer) => {
  const length = buffer.length;
  const arrayBuffer = new ArrayBuffer(44 + length * 2);
  const view = new DataView(arrayBuffer);
  
  // WAV header
  const writeString = (offset: number, string: string) => {
    for (let i = 0; i < string.length; i++) {
      view.setUint8(offset + i, string.charCodeAt(i));
    }
  };
  
  writeString(0, 'RIFF');
  view.setUint32(4, 36 + length * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, buffer.sampleRate, true);
  view.setUint32(28, buffer.sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, length * 2, true);
  
  // Convert float audio data to 16-bit PCM
  const data = buffer.getChannelData(0);
  let offset = 44;
  for (let i = 0; i < length; i++) {
    const sample = Math.max(-1, Math.min(1, data[i]));
    view.setInt16(offset, sample * 0x7FFF, true);
    offset += 2;
  }
  
  return arrayBuffer;
};

const ringtones = [
  { id: 'labtimer', name: 'Lab Timer', url: '' }, // URL will be generated
  { id: 'classic', name: 'Bird Chirping', url: 'https://assets.mixkit.co/active_storage/sfx/2434/2434-preview.mp3' },
  { id: 'gentle', name: 'Gentle Bell', url: 'https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3' },
  { id: 'chime', name: 'Wind Chime', url: 'https://assets.mixkit.co/active_storage/sfx/1631/1631-preview.mp3' }
];

// Audio hook
const useAudio = () => {
  const alarmAudioRef = useRef<HTMLAudioElement | null>(null);
  const alarmTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isAlarmPlaying, setIsAlarmPlaying] = useState(false);
  const [selectedRingtone, setSelectedRingtone] = useState(() => {
    const saved = localStorage.getItem('selected-ringtone');
    return saved || 'labtimer';
  });

  useEffect(() => {
    const currentRingtone = ringtones.find(r => r.id === selectedRingtone) || ringtones[0];
    let audioUrl = currentRingtone.url;
    
    // Generate lab timer beeps dynamically
    if (currentRingtone.id === 'labtimer') {
      audioUrl = createLabTimerBeeps();
    }
    
    const audio = new Audio(audioUrl);
    audio.loop = true;
    alarmAudioRef.current = audio;

    return () => {
      if (alarmAudioRef.current) {
        alarmAudioRef.current.pause();
        alarmAudioRef.current = null;
      }
      if (alarmTimeoutRef.current) {
        clearTimeout(alarmTimeoutRef.current);
      }
      // Clean up generated URL
      if (currentRingtone.id === 'labtimer' && audioUrl) {
        URL.revokeObjectURL(audioUrl);
      }
    };
  }, [selectedRingtone]);

  const changeRingtone = (ringtoneId: string) => {
    setSelectedRingtone(ringtoneId);
    localStorage.setItem('selected-ringtone', ringtoneId);
  };

  const previewRingtone = (ringtoneId: string) => {
    const ringtone = ringtones.find(r => r.id === ringtoneId);
    if (ringtone) {
      let audioUrl = ringtone.url;
      
      // Generate lab timer beeps for preview
      if (ringtone.id === 'labtimer') {
        audioUrl = createLabTimerBeeps();
      }
      
      const previewAudio = new Audio(audioUrl);
      previewAudio.play().catch(error => console.error('Error playing preview:', error));
      setTimeout(() => {
        previewAudio.pause();
        previewAudio.currentTime = 0;
        // Clean up generated URL
        if (ringtone.id === 'labtimer' && audioUrl) {
          URL.revokeObjectURL(audioUrl);
        }
      }, 2000);
    }
  };

  const playAlarm = () => {
    if (!alarmAudioRef.current) return;

    if (isAlarmPlaying) {
      if (alarmTimeoutRef.current) {
        clearTimeout(alarmTimeoutRef.current);
      }
      alarmAudioRef.current.currentTime = 0;
    }

    alarmAudioRef.current.play()
      .catch(error => console.error('Error playing alarm:', error));
    setIsAlarmPlaying(true);
    
    if (alarmTimeoutRef.current) {
      clearTimeout(alarmTimeoutRef.current);
    }
    alarmTimeoutRef.current = setTimeout(() => {
      stopAlarm();
    }, 60000);
  };

  const stopAlarm = () => {
    if (alarmAudioRef.current) {
      alarmAudioRef.current.pause();
      alarmAudioRef.current.currentTime = 0;
    }
    if (alarmTimeoutRef.current) {
      clearTimeout(alarmTimeoutRef.current);
    }
    setIsAlarmPlaying(false);
  };

  return {
    playAlarm,
    stopAlarm,
    isAlarmPlaying,
    selectedRingtone,
    changeRingtone,
    previewRingtone,
  };
};

// Wake Lock hook
const useWakeLock = () => {
  const [wakeLock, setWakeLock] = useState<WakeLockSentinel | null>(null);
  const [isWakeLockActive, setIsWakeLockActive] = useState(false);
  const [isWakeLockSupported, setIsWakeLockSupported] = useState(false);

  useEffect(() => {
    setIsWakeLockSupported('wakeLock' in navigator);
  }, []);

  const requestWakeLock = React.useCallback(async () => {
    if (!isWakeLockSupported) {
      console.log('Wake Lock API is not supported in this browser');
      return false;
    }

    if (isWakeLockActive) {
      return true;
    }

    try {
      const lock = await navigator.wakeLock.request('screen');
      setWakeLock(lock);
      setIsWakeLockActive(true);

      lock.addEventListener('release', () => {
        setIsWakeLockActive(false);
        setWakeLock(null);
      });

      return true;
    } catch (err: any) {
      console.error(`Wake Lock request failed: ${err.name}, ${err.message}`);

      return false;
    }
  }, [isWakeLockSupported, isWakeLockActive]);

  const releaseWakeLock = React.useCallback(async () => {
    if (wakeLock) {
      try {
        await wakeLock.release();
        setWakeLock(null);
        setIsWakeLockActive(false);
      } catch (err) {
        console.error('Wake Lock release failed:', err);
      }
    }
  }, [wakeLock]);

  useEffect(() => {
    const handleVisibilityChange = async () => {
      if (document.visibilityState === 'visible' && !isWakeLockActive && wakeLock) {
        try {
          const lock = await navigator.wakeLock.request('screen');
          setWakeLock(lock);
          setIsWakeLockActive(true);

          lock.addEventListener('release', () => {
            setIsWakeLockActive(false);
            setWakeLock(null);
          });
        } catch (err) {
          console.error('Wake Lock re-acquisition failed:', err);
        }
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      if (wakeLock) {
        wakeLock.release().catch(err => console.error('Wake Lock cleanup failed:', err));
      }
    };
  }, [wakeLock, isWakeLockActive]);

  return {
    requestWakeLock,
    releaseWakeLock,
    isWakeLockActive,
    isWakeLockSupported,
  };
};

// Timer hook
const useTimer = () => {
  const [steps, setSteps] = useState<TimerStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [remainingTime, setRemainingTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [mainTimerRemainingTime, setMainTimerRemainingTime] = useState(0);
  const [isUsingSteps, setIsUsingSteps] = useState(false);

  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const resetSteps = () => {
    setCurrentStepIndex(0);
    if (steps.length > 0) {
      setRemainingTime(steps[0].duration);
      const totalSeconds = steps.reduce((total, step) => total + step.duration, 0);
      setMainTimerRemainingTime(totalSeconds);
    }
  };

  return {
    steps,
    setSteps,
    currentStepIndex,
    setCurrentStepIndex,
    remainingTime,
    setRemainingTime,
    isRunning,
    setIsRunning,
    isPaused,
    setIsPaused,
    mainTimerRemainingTime,
    setMainTimerRemainingTime,
    isUsingSteps,
    setIsUsingSteps,
    formatTime,
    resetSteps,
  };
};

// TimeUnit Component
interface TimeUnitProps {
  value: number;
  label: string;
  onChange: (delta: number) => void;
  max?: number;
  showLabel?: boolean;
}

const TimeUnit: React.FC<TimeUnitProps> = ({
  value,
  label,
  onChange,
  max = 59,
  showLabel = true
}) => {
  const prevValue = value === 0 ? max : value - 1;
  const nextValue = value === max ? 0 : value + 1;
  const touchStartRef = useRef<number | null>(null);
  const wheelContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = wheelContainerRef.current;
    if (!element) return;

    const handleWheelEvent = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      const delta = e.deltaY > 0 ? -1 : 1;
      onChange(delta);
    };

    element.addEventListener('wheel', handleWheelEvent, { passive: false });

    return () => {
      element.removeEventListener('wheel', handleWheelEvent);
    };
  }, [onChange]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    touchStartRef.current = e.touches[0].clientY;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (touchStartRef.current === null) return;

    const touchDelta = touchStartRef.current - e.touches[0].clientY;
    if (Math.abs(touchDelta) > 20) {
      onChange(touchDelta > 0 ? 1 : -1);
      touchStartRef.current = e.touches[0].clientY;
    }
  };

  const handleTouchEnd = () => {
    touchStartRef.current = null;
  };

  return (
    <div className="flex flex-col items-center">
      {showLabel && (
        <div className="text-lg md:text-2xl text-gray-600 mb-2 md:mb-4 font-medium">
          {label}
        </div>
      )}
      <div
        ref={wheelContainerRef}
        className="relative h-[120px] md:h-[180px] overflow-hidden glass rounded-xl w-[80px] md:w-[100px] touch-none select-none shadow-xl border-2 border-purple-100/50 hover:shadow-2xl cursor-pointer overscroll-contain"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <div className="text-gray-400 text-2xl md:text-4xl mb-2 md:mb-4 font-light opacity-50">
            {String(prevValue).padStart(2, '0')}
          </div>
          <div className="text-indigo-600 text-4xl md:text-6xl font-bold mb-2 md:mb-4 glass-strong w-full text-center py-2 shadow-inner rounded-lg mx-2">
            {String(value).padStart(2, '0')}
          </div>
          <div className="text-gray-400 text-2xl md:text-4xl font-light opacity-50">
            {String(nextValue).padStart(2, '0')}
          </div>
        </div>
      </div>
    </div>
  );
};

// CountdownDisplay Component
interface CountdownDisplayProps {
  hours: number;
  minutes: number;
  seconds: number;
  isRunning: boolean;
  isPaused: boolean;
  onPause: () => void;
  onResume: () => void;
  onComplete: () => void;
}

const CountdownDisplay: React.FC<CountdownDisplayProps> = ({
  hours,
  minutes,
  seconds,
  isRunning,
  isPaused,
  onPause,
  onResume,
  onComplete,
}) => {
  const prevTimeRef = useRef({ hours, minutes, seconds });

  useEffect(() => {
    if (isRunning && !isPaused) {
      const totalSeconds = hours * 3600 + minutes * 60 + seconds;
      if (totalSeconds === 0 && prevTimeRef.current.hours === 0 && 
          prevTimeRef.current.minutes === 0 && prevTimeRef.current.seconds === 1) {
        onComplete();
      }
    }
    prevTimeRef.current = { hours, minutes, seconds };
  }, [hours, minutes, seconds, isRunning, isPaused, onComplete]);

  if (!isRunning && !isPaused) {
    return (
      <div className="text-6xl md:text-8xl font-bold text-center text-gray-300 py-8">
        --<span className="mx-2 md:mx-4 text-gray-200">:</span>--<span className="mx-2 md:mx-4 text-gray-200">:</span>--
      </div>
    );
  }

  const displayClass = `text-6xl md:text-8xl font-bold text-center py-8 ${
    isPaused 
      ? 'text-gray-400' 
      : isRunning 
        ? 'text-indigo-600' 
        : 'text-gray-300'
  }`;

  return (
    <div className={displayClass}>
      {String(hours).padStart(2, '0')}
      <span className="mx-2 md:mx-4 text-indigo-400">:</span>
      {String(minutes).padStart(2, '0')}
      <span className="mx-2 md:mx-4 text-indigo-400">:</span>
      {String(seconds).padStart(2, '0')}
    </div>
  );
};

// SavePresetModal Component
interface SavePresetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
}

const SavePresetModal: React.FC<SavePresetModalProps> = ({
  isOpen,
  onClose,
  onSave
}) => {
  const [presetName, setPresetName] = useState('');

  if (!isOpen) return null;

  const handleSave = () => {
    if (presetName.trim()) {
      onSave(presetName.trim());
      setPresetName('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSave();
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="glass-strong p-6 rounded-2xl w-full max-w-sm md:max-w-md shadow-2xl animate-in fade-in duration-300">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-800">Save Preset</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <input
          type="text"
          placeholder="Enter preset name..."
          value={presetName}
          onChange={(e) => setPresetName(e.target.value)}
          onKeyPress={handleKeyPress}
          className="w-full glass border-2 border-purple-100 rounded-xl p-3 text-gray-800 mb-6 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          autoFocus
        />

        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-xl glass hover:bg-gray-100 text-gray-700 transition-colors font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!presetName.trim()}
            className="px-6 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
};

// RingtoneSelector Component
interface RingtoneSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  selectedRingtone: string;
  onSelect: (ringtoneId: string) => void;
  onPreview: (ringtoneId: string) => void;
}

const RingtoneSelector: React.FC<RingtoneSelectorProps> = ({
  isOpen,
  onClose,
  selectedRingtone,
  onSelect,
  onPreview
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white p-6 rounded-lg w-full max-w-md shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800">Choose Ringtone</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        
        <div className="space-y-2">
          {ringtones.map((ringtone) => (
            <div
              key={ringtone.id}
              className={`flex items-center justify-between p-3 rounded-lg border transition-colors ${
                selectedRingtone === ringtone.id
                  ? 'bg-primary/10 border-primary text-primary'
                  : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
              }`}
            >
              <label className="flex items-center gap-3 cursor-pointer flex-1">
                <input
                  type="radio"
                  name="ringtone"
                  value={ringtone.id}
                  checked={selectedRingtone === ringtone.id}
                  onChange={() => onSelect(ringtone.id)}
                  className="w-4 h-4 text-primary"
                />
                <span className="font-medium">{ringtone.name}</span>
              </label>
              <button
                onClick={() => onPreview(ringtone.id)}
                className="p-2 text-gray-400 hover:text-primary hover:bg-primary/10 rounded-full transition-colors"
              >
                <Play size={16} />
              </button>
            </div>
          ))}
        </div>

        <div className="flex justify-end gap-2 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded bg-primary text-white hover:bg-primary/90 transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

// Main SequentialTimerPage Component
const SequentialTimerPage = () => {
  const [timerName, setTimerName] = useState('');
  const [inputHours, setInputHours] = useState(0);
  const [inputMinutes, setInputMinutes] = useState(0);
  const [inputSeconds, setInputSeconds] = useState(0);
  const [displayHours, setDisplayHours] = useState(0);
  const [displayMinutes, setDisplayMinutes] = useState(0);
  const [displaySeconds, setDisplaySeconds] = useState(0);
  const [isMainTimerRunning, setIsMainTimerRunning] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [presets, setPresets] = useState<Preset[]>([]);
  const [isPresetsOpen, setIsPresetsOpen] = useState(false);
  const [isRingtoneOpen, setIsRingtoneOpen] = useState(false);
  const [isCountUpMode, setIsCountUpMode] = useState(false);
  const [isManualMode, setIsManualMode] = useState(false);
  const [isWaitingForManualTrigger, setIsWaitingForManualTrigger] = useState(false);
  const [hasSessionStarted, setHasSessionStarted] = useState(false);

  const {
    steps,
    setSteps,
    currentStepIndex,
    setCurrentStepIndex,
    remainingTime,
    setRemainingTime,
    isRunning,
    setIsRunning,
    isPaused,
    setIsPaused,
    mainTimerRemainingTime,
    setMainTimerRemainingTime,
    isUsingSteps,
    setIsUsingSteps,
    formatTime,
    resetSteps,
  } = useTimer();

  const { playAlarm, stopAlarm, isAlarmPlaying, selectedRingtone, changeRingtone, previewRingtone } = useAudio();

  const { requestWakeLock, releaseWakeLock, isWakeLockActive, isWakeLockSupported } = useWakeLock();

  useEffect(() => {
    const loadedPresets = loadPresetsFromStorage();
    setPresets(loadedPresets);
  }, []);

  useEffect(() => {
    if (isMainTimerRunning && !isPaused) {
      requestWakeLock();
    } else {
      releaseWakeLock();
    }
  }, [isMainTimerRunning, isPaused]);

  useEffect(() => {
    if (steps.length > 0) {
      const totalSeconds = steps.reduce((total, step) => total + step.duration, 0);
      const hours = Math.floor(totalSeconds / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;
      
      if (isUsingSteps) {
        setDisplayHours(hours);
        setDisplayMinutes(minutes);
        setDisplaySeconds(seconds);
        setMainTimerRemainingTime(totalSeconds);
        setRemainingTime(steps[0].duration);
      }
    }
  }, [steps, isUsingSteps, setDisplayHours, setDisplayMinutes, setDisplaySeconds, setMainTimerRemainingTime, setRemainingTime]);

  const handleTimeChange = (type: 'hours' | 'minutes' | 'seconds', delta: number) => {
    if (isMainTimerRunning) return;
    
    switch (type) {
      case 'hours':
        setInputHours(prev => {
          const newValue = prev + delta;
          if (newValue >= 24) return 0;
          if (newValue < 0) return 23;
          return newValue;
        });
        break;
      case 'minutes':
        setInputMinutes(prev => {
          const newValue = prev + delta;
          if (newValue >= 60) return 0;
          if (newValue < 0) return 59;
          return newValue;
        });
        break;
      case 'seconds':
        setInputSeconds(prev => {
          const newValue = prev + delta;
          if (newValue >= 60) return 0;
          if (newValue < 0) return 59;
          return newValue;
        });
        break;
    }

    if (!isUsingSteps) {
      const totalSeconds = inputHours * 3600 + inputMinutes * 60 + inputSeconds;
      setMainTimerRemainingTime(totalSeconds);
      setDisplayHours(inputHours);
      setDisplayMinutes(inputMinutes);
      setDisplaySeconds(inputSeconds);
    }
  };

  const startMainTimer = () => {
    const totalInputSeconds = inputHours * 3600 + inputMinutes * 60 + inputSeconds;

    if (steps.length > 0) {
      setIsUsingSteps(true);
      setIsManualMode(false);
      setHasSessionStarted(true);
      if (isPaused) {
        setIsPaused(false);
        setIsMainTimerRunning(true);
        setIsRunning(true);
      } else if (!isMainTimerRunning) {
        setIsMainTimerRunning(true);
        setIsRunning(true);
        setCurrentStepIndex(0);
        setRemainingTime(steps[0].duration);
        setIsPaused(false);
      }
    } else if (totalInputSeconds > 0) {
      setIsUsingSteps(false);
      setIsManualMode(false);
      setHasSessionStarted(true);
      if (!isMainTimerRunning) {
        setMainTimerRemainingTime(totalInputSeconds);
        setDisplayHours(inputHours);
        setDisplayMinutes(inputMinutes);
        setDisplaySeconds(inputSeconds);
        setIsMainTimerRunning(true);
        setIsPaused(false);
      }
    } else if (totalInputSeconds === 0) {
      setIsUsingSteps(false);
      setIsManualMode(false);
      setIsCountUpMode(true);
      setHasSessionStarted(true);
      if (!isMainTimerRunning) {
        setMainTimerRemainingTime(0);
        setDisplayHours(0);
        setDisplayMinutes(0);
        setDisplaySeconds(0);
        setIsMainTimerRunning(true);
        setIsPaused(false);
      }
    } else {
      setIsCountUpMode(false);
    }
    stopAlarm();
  };

  const pauseMainTimer = () => {
    setIsPaused(true);
    setIsMainTimerRunning(false);
    setIsRunning(false);
  };

  const resumeMainTimer = () => {
    setIsPaused(false);
    setIsMainTimerRunning(true);
    setIsRunning(true);
  };

  const startManualMode = () => {
    if (steps.length === 0) return;

    setIsUsingSteps(true);
    setIsManualMode(true);
    setHasSessionStarted(true);

    if (isWaitingForManualTrigger) {
      setIsWaitingForManualTrigger(false);
      setIsMainTimerRunning(true);
      setIsRunning(true);
      setIsPaused(false);
    } else if (isPaused) {
      setIsPaused(false);
      setIsMainTimerRunning(true);
      setIsRunning(true);
    } else if (!isMainTimerRunning) {
      setIsMainTimerRunning(true);
      setIsRunning(true);
      setCurrentStepIndex(0);
      setRemainingTime(steps[0].duration);
      setIsPaused(false);
      setIsWaitingForManualTrigger(false);
    }
    stopAlarm();
  };

  const pauseManualMode = () => {
    setIsPaused(true);
    setIsMainTimerRunning(false);
    setIsRunning(false);
  };

  const resumeManualMode = () => {
    setIsPaused(false);
    setIsMainTimerRunning(true);
    setIsRunning(true);
  };

  const resetMainTimer = () => {
    setIsMainTimerRunning(false);
    setIsRunning(false);
    setIsCountUpMode(false);
    setIsManualMode(false);
    setIsWaitingForManualTrigger(false);
    setCurrentStepIndex(0);
    setHasSessionStarted(false);
    if (isUsingSteps && steps.length > 0) {
      setRemainingTime(steps[0].duration);
      const totalSeconds = steps.reduce((total, step) => total + step.duration, 0);
      setMainTimerRemainingTime(totalSeconds);
    } else {
      const totalSeconds = inputHours * 3600 + inputMinutes * 60 + inputSeconds;
      setMainTimerRemainingTime(totalSeconds);
      setDisplayHours(inputHours);
      setDisplayMinutes(inputMinutes);
      setDisplaySeconds(inputSeconds);
    }
    setIsPaused(false);
    stopAlarm();
  };

  const clearTimeInput = () => {
    setInputHours(0);
    setInputMinutes(0);
    setInputSeconds(0);
    if (!isUsingSteps) {
      setDisplayHours(0);
      setDisplayMinutes(0);
      setDisplaySeconds(0);
      setMainTimerRemainingTime(0);
    }
  };

  const clearAllSteps = () => {
    if (!isRunning) {
      setSteps([]);
      setIsUsingSteps(false);
      setCurrentStepIndex(0);
      setRemainingTime(0);
      const totalSeconds = inputHours * 3600 + inputMinutes * 60 + inputSeconds;
      setMainTimerRemainingTime(totalSeconds);
      setDisplayHours(inputHours);
      setDisplayMinutes(inputMinutes);
      setDisplaySeconds(inputSeconds);
    }
  };

  const addStep = () => {
    const totalSeconds = inputHours * 3600 + inputMinutes * 60 + inputSeconds;
    if (totalSeconds > 0) {
      const newStep: TimerStep = {
        id: Date.now(),
        name: timerName || `Step ${steps.length + 1}`,
        duration: totalSeconds,
        isGap: false,
      };
      const newSteps = [...steps, newStep];
      setSteps(newSteps);
      setTimerName('');
      setIsUsingSteps(true);

      const totalStepSeconds = newSteps.reduce((total, step) => total + step.duration, 0);
      setDisplayHours(Math.floor(totalStepSeconds / 3600));
      setDisplayMinutes(Math.floor((totalStepSeconds % 3600) / 60));
      setDisplaySeconds(totalStepSeconds % 60);
      setMainTimerRemainingTime(totalStepSeconds);
      if (newSteps.length === 1) {
        setRemainingTime(totalSeconds);
      }
    }
  };

  const addGap = () => {
    const totalSeconds = inputHours * 3600 + inputMinutes * 60 + inputSeconds;
    if (totalSeconds > 0 && steps.length > 0) {
      const normalSteps = steps.filter(step => !step.isGap);
      if (normalSteps.length < 2) return; // Need at least 2 normal steps to add gaps
      
      const newSteps = [];
      let normalStepIndex = 0;
      
      for (let i = 0; i < steps.length; i++) {
        newSteps.push(steps[i]);
        
        // If this is a normal step and not the last normal step, add a gap after it
        if (!steps[i].isGap) {
          normalStepIndex++;
          if (normalStepIndex < normalSteps.length) {
            const gapStep: TimerStep = {
              id: Date.now() + i, // Ensure unique IDs
              name: 'Gap',
              duration: totalSeconds,
              isGap: true,
            };
            newSteps.push(gapStep);
          }
        }
      }
      
      setSteps(newSteps);
      setTimerName('');
      
      const totalStepSeconds = newSteps.reduce((total, step) => total + step.duration, 0);
      setDisplayHours(Math.floor(totalStepSeconds / 3600));
      setDisplayMinutes(Math.floor((totalStepSeconds % 3600) / 60));
      setDisplaySeconds(totalStepSeconds % 60);
      setMainTimerRemainingTime(totalStepSeconds);
    }
  };

  const deleteStep = (stepId: number) => {
    if (isRunning) return;
    const newSteps = steps.filter(step => step.id !== stepId);
    setSteps(newSteps);
    if (newSteps.length === 0) {
      setIsUsingSteps(false);
    }
  };

  const savePreset = (name: string) => {
    if (steps.length > 0) {
      const newPreset: Preset = {
        id: Date.now(),
        name,
        steps: [...steps],
      };
      const updatedPresets = [...presets, newPreset];
      setPresets(updatedPresets);
      savePresetsToStorage(updatedPresets);
      setIsModalOpen(false);
    }
  };

  const loadPreset = (preset: Preset) => {
    setSteps([...preset.steps]);
    setIsPresetsOpen(false);
    setIsUsingSteps(true);
  };

  const deletePreset = (presetId: number) => {
    const updatedPresets = presets.filter(preset => preset.id !== presetId);
    setPresets(updatedPresets);
    savePresetsToStorage(updatedPresets);
  };

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isMainTimerRunning && !isPaused) {
      interval = setInterval(() => {
        if (isUsingSteps) {
          setMainTimerRemainingTime((prev) => {
            if (prev <= 1) {
              if (!isManualMode) {
                setIsMainTimerRunning(false);
                setIsRunning(false);
                setHasSessionStarted(false);
                playAlarm();
                resetSteps();
                return steps.reduce((total, step) => total + step.duration, 0);
              }
              return prev;
            }
            return prev - 1;
          });

          setRemainingTime((prev) => {
            if (prev <= 1) {
              if (!steps[currentStepIndex].isGap) {
                playAlarm();
              }

              if (isManualMode) {
                if (currentStepIndex < steps.length - 1) {
                  setIsMainTimerRunning(false);
                  setIsRunning(false);
                  setIsWaitingForManualTrigger(true);
                  setCurrentStepIndex((prevIndex) => prevIndex + 1);
                  return steps[currentStepIndex + 1].duration;
                } else {
                  setIsMainTimerRunning(false);
                  setIsRunning(false);
                  setIsManualMode(false);
                  setIsWaitingForManualTrigger(false);
                  setHasSessionStarted(false);
                  setCurrentStepIndex(0);
                  resetSteps();
                  return steps[0].duration;
                }
              } else {
                if (currentStepIndex < steps.length - 1) {
                  setCurrentStepIndex((prevIndex) => prevIndex + 1);
                  return steps[currentStepIndex + 1].duration;
                } else {
                  setIsRunning(false);
                  setHasSessionStarted(false);
                  setCurrentStepIndex(0);
                  resetSteps();
                  return steps[0].duration;
                }
              }
            }
            return prev - 1;
          });
        } else if (isCountUpMode) {
          setMainTimerRemainingTime((prev) => prev + 1);
        } else {
          setMainTimerRemainingTime((prev) => {
            if (prev <= 1) {
              setIsMainTimerRunning(false);
              setHasSessionStarted(false);
              playAlarm();
              return 0;
            }
            return prev - 1;
          });
        }
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isMainTimerRunning, isPaused, currentStepIndex, steps, isUsingSteps, isCountUpMode, isManualMode, playAlarm, resetSteps, setMainTimerRemainingTime, setRemainingTime, setIsMainTimerRunning, setIsRunning, setCurrentStepIndex]);

  useEffect(() => {
    if (mainTimerRemainingTime > 0) {
      const h = Math.floor(mainTimerRemainingTime / 3600);
      const m = Math.floor((mainTimerRemainingTime % 3600) / 60);
      const s = mainTimerRemainingTime % 60;
      
      setDisplayHours(h);
      setDisplayMinutes(m);
      setDisplaySeconds(s);
    }
  }, [mainTimerRemainingTime]);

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
                <div className="w-10 h-10 rounded-xl bg-bio-blue flex items-center justify-center text-white">
                  <Play className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-xl font-semibold text-foreground">Sequential Timer</h1>
                  <p className="text-sm text-muted-foreground">Multi-step protocol timer</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Timer App */}
      <div className="bg-gradient-to-br from-white to-purple-50 text-gray-800 py-8 px-4 pb-32 md:pb-24 md:flex md:items-center md:justify-center">
        <div className="w-full max-w-2xl space-y-6 md:space-y-12">
          {/* Main Display */}
          <div className="glass-strong p-4 md:p-8 rounded-2xl shadow-2xl border border-purple-200/50 relative">
            {isWakeLockActive && (
              <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 bg-green-100 text-green-700 rounded-full text-sm font-medium shadow-sm">
                <Eye size={14} />
                <span className="hidden sm:inline">Screen awake</span>
              </div>
            )}
            <CountdownDisplay
              hours={displayHours}
              minutes={displayMinutes}
              seconds={displaySeconds}
              isRunning={isMainTimerRunning}
              isPaused={isPaused}
              onPause={pauseMainTimer}
              onResume={resumeMainTimer}
              onComplete={playAlarm}
            />
          </div>

          {/* Time Input */}
          <div className="glass p-4 md:p-6 rounded-2xl shadow-lg border border-purple-100/50">
            <div className="flex justify-center items-center gap-2 md:gap-4 mb-6">
              <TimeUnit 
                value={inputHours} 
                label="Hours" 
                onChange={(delta) => handleTimeChange('hours', delta)}
                max={23}
              />
              <div className="text-4xl md:text-6xl font-light mt-8 md:mt-12 text-indigo-300">:</div>
              <TimeUnit 
                value={inputMinutes} 
                label="Minutes" 
                onChange={(delta) => handleTimeChange('minutes', delta)}
              />
              <div className="text-4xl md:text-6xl font-light mt-8 md:mt-12 text-indigo-300">:</div>
              <TimeUnit 
                value={inputSeconds} 
                label="Seconds" 
                onChange={(delta) => handleTimeChange('seconds', delta)}
              />
            </div>

            <input
              type="text"
              placeholder="Timer name (optional)"
              className="w-full glass border-2 border-purple-100 rounded-xl p-3 text-gray-800 mb-4 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              value={timerName}
              onChange={(e) => setTimerName(e.target.value)}
            />

            <div className="flex gap-3">
              <button
                onClick={addStep}
                className="flex-1 bg-gradient-to-r from-indigo-100 to-purple-100 hover:from-indigo-200 hover:to-purple-200 text-indigo-700 rounded-xl p-3 transition font-medium shadow-md text-sm md:text-base"
              >
                Add Step
              </button>
              <button
                onClick={addGap}
                className="flex-1 bg-gradient-to-r from-green-100 to-emerald-100 hover:from-green-200 hover:to-emerald-200 text-green-700 rounded-xl p-3 transition font-medium shadow-md text-sm md:text-base"
                disabled={steps.filter(step => !step.isGap).length < 2}
              >
                Add Gap
              </button>
              <button
                onClick={clearTimeInput}
                className="flex-1 glass hover:bg-gray-100 text-gray-700 rounded-xl p-3 transition font-medium shadow-md text-sm md:text-base"
              >
                Clear
              </button>
            </div>
          </div>

          {/* Preset Controls */}
          <div className="flex flex-row items-center gap-4">
            <button
              onClick={() => setIsModalOpen(true)}
              className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg"
              disabled={steps.length === 0}
            >
              <Save size={18} /> Save Preset
            </button>

            <div className="flex-1 relative min-w-0">
              <button
                onClick={() => setIsPresetsOpen(!isPresetsOpen)}
                className="w-full p-3 glass-strong rounded-xl flex items-center justify-between text-left hover:bg-white/90 transition-colors shadow-lg border border-purple-100/50"
              >
                <span className="text-base md:text-lg font-bold text-gray-800">Saved Presets</span>
                {isPresetsOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
              </button>

              {isPresetsOpen && (
                <div className="absolute left-0 right-0 mt-2 glass-strong rounded-xl shadow-2xl z-10 border border-purple-100/50">
                  <div className="p-4 pb-16 space-y-3">
                    {presets.length === 0 ? (
                      <div className="text-center text-gray-500 py-8">
                        No presets saved yet
                      </div>
                    ) : (
                      presets.map(preset => (
                        <div
                          key={preset.id}
                          className="flex flex-col md:flex-row items-start md:items-center justify-between p-4 glass rounded-xl gap-3 border border-purple-50"
                        >
                          <span className="font-medium text-gray-700">{preset.name}</span>
                          <div className="flex gap-2 w-full md:w-auto">
                            <button
                              onClick={() => loadPreset(preset)}
                              className="flex-1 md:flex-none px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-lg text-sm font-medium transition-all shadow-md"
                            >
                              Load
                            </button>
                            <button
                              onClick={() => deletePreset(preset.id)}
                              className="flex-1 md:flex-none px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg text-sm font-medium transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Steps List */}
          <div className="space-y-3">
            {steps.map((step, index) => {
              const normalStepIndex = steps.slice(0, index + 1).filter(s => !s.isGap).length;
              const progress = index === currentStepIndex && isRunning
                ? ((step.duration - remainingTime) / step.duration) * 100
                : index < currentStepIndex
                ? 100
                : 0;

              return (
                <div
                  key={step.id}
                  className={`relative overflow-hidden rounded-xl shadow-lg border-2 ${
                    step.isGap
                      ? 'glass border-green-200/50'
                      :
                    index === currentStepIndex && isRunning
                      ? 'glass pulse-glow border-indigo-400'
                      : 'glass-strong border-purple-100/50'
                  }`}
                >
                  <div
                    className={`absolute left-0 top-0 h-full transition-all duration-1000 opacity-60 ${
                      step.isGap 
                        ? 'bg-gradient-to-r from-green-200 to-emerald-200'
                        : 'bg-gradient-to-r from-indigo-200 to-purple-200'
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                  
                  <div className={`relative flex items-center justify-between ${
                    step.isGap ? 'py-1 px-4' : 'p-4'
                  }`}>
                    <span className={`text-base md:text-lg font-medium flex-shrink-0 mr-4 ${
                      step.isGap
                        ? index === currentStepIndex && isRunning ? 'text-green-600' : 'text-gray-400'
                        : 'text-gray-800'
                    }`}>
                      {step.isGap ? step.name : `${normalStepIndex}. ${step.name}`}
                    </span>
                    <div className="flex items-center gap-4">
                      <span className={`text-2xl md:text-3xl font-bold ${
                        step.isGap
                          ? index === currentStepIndex && isRunning ? 'text-green-600' : 'text-gray-300'
                          :
                        index === currentStepIndex && isRunning ? 'text-indigo-600' : 'text-gray-500'
                      }`}>
                        {formatTime(index === currentStepIndex ? remainingTime : step.duration)}
                      </span>
                      {!isRunning && (
                        <button
                          onClick={() => deleteStep(step.id)}
                          className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors flex-shrink-0"
                        >
                          <X size={18} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Fixed Bottom Controls */}
        <div className="fixed bottom-0 left-0 right-0 p-4 z-50">
          <div className="max-w-2xl mx-auto">
            <div className="flex flex-wrap justify-center gap-3">
              {!isManualMode && !isPaused ? (
                <button
                  onClick={isMainTimerRunning ? pauseMainTimer : startMainTimer}
                  className={`px-3 py-3 rounded-xl flex items-center gap-2 font-semibold transition-all shadow-lg ${
                    isMainTimerRunning
                      ? 'glass-strong hover:bg-white/90 text-gray-700'
                      : 'glass-strong hover:bg-white/90 text-gray-700'
                  }`}
                >
                  {isMainTimerRunning ? (
                    <>
                      <Pause size={18} /> Pause
                    </>
                  ) : (
                    <>
                      <Play size={18} /> Start
                    </>
                  )}
                </button>
              ) : !isManualMode && isPaused ? (
                <button
                  onClick={resumeMainTimer}
                  className="px-3 py-3 rounded-xl flex items-center gap-2 font-semibold glass-strong hover:bg-white/90 text-gray-700 transition-all shadow-lg"
                >
                  <Play size={18} /> Resume
                </button>
              ) : null}

              {isManualMode && !isPaused ? (
                <button
                  onClick={isMainTimerRunning ? pauseManualMode : startManualMode}
                  className={`px-3 py-3 rounded-xl flex items-center gap-2 font-semibold transition-all shadow-lg ${
                    isMainTimerRunning
                      ? 'glass-strong hover:bg-white/90 text-gray-700'
                      : 'glass-strong hover:bg-white/90 text-gray-700'
                  }`}
                >
                  {isMainTimerRunning ? (
                    <>
                      <Pause size={18} /> Pause
                    </>
                  ) : (
                    <>
                      <Play size={18} /> Manual
                    </>
                  )}
                </button>
              ) : isManualMode && isPaused ? (
                <button
                  onClick={resumeManualMode}
                  className="px-3 py-3 rounded-xl flex items-center gap-2 font-semibold glass-strong hover:bg-white/90 text-gray-700 transition-all shadow-lg"
                >
                  <Play size={18} /> Resume
                </button>
              ) : null}

              {!isManualMode && !isMainTimerRunning && !isPaused && steps.length > 0 && (
                <button
                  onClick={startManualMode}
                  className="px-3 py-3 rounded-xl flex items-center gap-2 font-semibold glass-strong hover:bg-white/90 text-gray-700 transition-all shadow-lg"
                >
                  <Play size={18} /> Manual
                </button>
              )}

              {hasSessionStarted && (
                <button
                  onClick={resetMainTimer}
                  className="px-3 py-3 rounded-xl glass-strong hover:bg-white/90 text-gray-700 flex items-center gap-2 font-semibold transition-all shadow-lg"
                >
                  <RefreshCw size={18} /> Reset
                </button>
              )}

              {isAlarmPlaying && (
                <button
                  onClick={stopAlarm}
                  className="px-3 py-3 rounded-xl bg-red-100/90 hover:bg-red-200/90 text-red-700 transition-colors flex items-center gap-2 shadow-lg font-semibold"
                >
                  <Volume2 size={18} />
                </button>
              )}

              {steps.length > 0 && !isRunning && (
                <button
                  onClick={clearAllSteps}
                  className="px-3 py-3 rounded-xl glass-strong hover:bg-white/90 text-gray-700 flex items-center gap-2 font-semibold transition-all shadow-lg"
                >
                  <Trash2 size={18} />
                </button>
              )}

              {!isMainTimerRunning && !isPaused && !isAlarmPlaying && !isWaitingForManualTrigger && (
                <button
                  onClick={() => setIsRingtoneOpen(true)}
                  className="px-3 py-3 rounded-xl glass-strong hover:bg-white/90 text-gray-700 flex items-center justify-center font-semibold transition-all shadow-lg"
                >
                  <Music size={18} />
                </button>
              )}
            </div>
          </div>
        </div>

        <SavePresetModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={savePreset}
        />
        
        <RingtoneSelector
          isOpen={isRingtoneOpen}
          onClose={() => setIsRingtoneOpen(false)}
          selectedRingtone={selectedRingtone}
          onSelect={changeRingtone}
          onPreview={previewRingtone}
        />
      </div>
    </div>
  );
};

export default SequentialTimerPage;