import { EVENT_SUBTITLE } from "@/config/event";

export function Brand() {
  return (
    <div className="brand" aria-label={`Gomplast, ${EVENT_SUBTITLE}`}>
      <img
        className="brand-logo"
        src="/Dise%C3%B1o%20sin%20t%C3%ADtulo%20(3).png"
        alt="Gomplast"
      />
      <span className="brand-copy">
        <span className="brand-subtitle">{EVENT_SUBTITLE}</span>
      </span>
    </div>
  );
}
