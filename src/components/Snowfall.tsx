import type { CSSProperties } from "react";

const flakes = Array.from({ length: 28 }, (_, index) => ({
  left: `${(index * 37 + 11) % 100}%`,
  delay: `${-((index * 1.73) % 18)}s`,
  duration: `${14 + ((index * 7) % 12)}s`,
  size: `${10 + ((index * 13) % 13)}px`,
  opacity: 0.28 + ((index * 17) % 45) / 100,
  drift: `${((index * 19) % 90) - 45}px`,
}));

export function Snowfall() {
  return (
    <div className="snowfall" aria-hidden="true">
      {flakes.map((flake, index) => (
        <span
          className="snowflake"
          key={index}
          style={{
            "--snow-left": flake.left,
            "--snow-delay": flake.delay,
            "--snow-duration": flake.duration,
            "--snow-size": flake.size,
            "--snow-opacity": flake.opacity,
            "--snow-drift": flake.drift,
          } as CSSProperties}
        >
          ❄
        </span>
      ))}
    </div>
  );
}
