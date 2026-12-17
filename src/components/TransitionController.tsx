import React from "react";
import { Clock, MapPin } from "lucide-react";

export type TransitionStyle = "wipe" | "focus" | "ribbon";

export interface ActiveTransition {
  style: TransitionStyle;
  location: string;
  timeLabel: string;
  tag?: string;
}

interface TransitionControllerProps {
  transition: ActiveTransition | null;
  onDismiss?: () => void;
}

/**
 * Adaptive, context-aware Transition UI Controller.
 * Replaces repetitive black-screen + stiff serif loading fades with:
 * - "wipe": Warm parchment directional slide-wipe (City Map <-> District)
 * - "focus": Soft warm translucent focus veil (District <-> Building / Mini-game)
 * - "ribbon": Non-blocking modern-editorial top location/time ribbon (Scene changes)
 */
export const TransitionController: React.FC<TransitionControllerProps> = ({
  transition,
  onDismiss,
}) => {
  if (!transition) return null;

  if (transition.style === "ribbon") {
    return (
      <div
        className="editorial-location-ribbon"
        data-testid="scene-transition-ribbon"
        role="status"
        aria-live="polite"
        onClick={onDismiss}
      >
        <span className="editorial-ribbon-dot" aria-hidden="true" />
        <MapPin size={14} className="editorial-ribbon-icon" />
        <span className="editorial-ribbon-place">{transition.location}</span>
        <span className="editorial-ribbon-sep" aria-hidden="true">
          ·
        </span>
        <Clock size={12} className="editorial-ribbon-icon" />
        <span className="editorial-ribbon-time font-mono">
          {transition.timeLabel}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`adaptive-veil adaptive-veil-${transition.style}`}
      data-testid="adaptive-transition-veil"
      aria-hidden="true"
    >
      <div className="adaptive-veil-pill">
        {transition.tag && (
          <span className="adaptive-veil-tag font-mono">{transition.tag}</span>
        )}
        <div className="adaptive-veil-place">
          <MapPin size={15} />
          <span>{transition.location}</span>
        </div>
        <div className="adaptive-veil-time font-mono">
          <Clock size={12} />
          <span>{transition.timeLabel}</span>
        </div>
      </div>
    </div>
  );
};
