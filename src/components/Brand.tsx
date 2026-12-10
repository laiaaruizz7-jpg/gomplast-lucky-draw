import { Sparkles } from "lucide-react";

import { COMPANY_NAME, EVENT_SUBTITLE } from "@/config/event";

export function Brand() {
  return (
    <div className="brand" aria-label={`${COMPANY_NAME}, ${EVENT_SUBTITLE}`}>
      <span className="brand-mark" aria-hidden="true">
        <Sparkles size={18} strokeWidth={2.2} />
      </span>
      <span className="brand-copy">
        <span className="brand-name">{COMPANY_NAME}</span>
        <span className="brand-subtitle">{EVENT_SUBTITLE}</span>
      </span>
    </div>
  );
}
