import { useEffect, useRef } from "react";

interface SantaWheelHelperProps {
  isSpinning: boolean;
}

export function SantaWheelHelper({ isSpinning }: SantaWheelHelperProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isSpinning) {
      video.currentTime = 0;
      void video.play().catch(() => undefined);
    } else {
      video.pause();
      video.currentTime = 0;
    }
  }, [isSpinning]);

  return (
    <div className={`santa-helper${isSpinning ? " is-spinning" : ""}`} aria-hidden="true">
      <video
        ref={videoRef}
        className="santa-helper-video"
        src="/gif.mp4"
        poster="/PAPANOEL.jpeg"
        muted
        playsInline
        loop
        preload="auto"
        autoPlay={isSpinning}
        onCanPlay={(event) => {
          if (isSpinning) void event.currentTarget.play().catch(() => undefined);
        }}
      />
    </div>
  );
}
