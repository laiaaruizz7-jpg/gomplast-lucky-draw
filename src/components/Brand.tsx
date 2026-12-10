import { EVENT_SUBTITLE } from "@/config/event";

export function Brand() {
  return (
    <div className="brand" aria-label={`Gomplast, ${EVENT_SUBTITLE}`}>
      <img
        className="brand-logo"
        src="/Gomplast%20B.%20ES..png"
        alt="Gomplast"
      />
      <span className="brand-copy">
        <span className="brand-subtitle">{EVENT_SUBTITLE}</span>
      </span>
    </div>
  );
}
