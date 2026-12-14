import { cn } from "@/lib/utils";
import { Mic, MicOff } from "lucide-react";

// The push-to-talk control. Turns gold and pulses while it is listening.
export function VoiceOrb({ listening, busy, supported, onPress }) {
  const disabled = busy || !supported;
  return (
    <button
      type="button"
      onClick={onPress}
      disabled={disabled}
      aria-label={listening ? "Stop listening" : "Talk to the operator"}
      className={cn(
        "relative flex h-24 w-24 items-center justify-center rounded-full border-2 transition-all",
        listening
          ? "border-black xa-gold scale-105 shadow-[0_0_0_10px_rgba(255,234,0,0.18)]"
          : "border-black/15 bg-white hover:border-black",
        disabled && "cursor-not-allowed opacity-45"
      )}
    >
      {listening ? <Mic className="h-8 w-8 text-black" /> : <MicOff className="h-8 w-8 text-black/60" />}
    </button>
  );
}