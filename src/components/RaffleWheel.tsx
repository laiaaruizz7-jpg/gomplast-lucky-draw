import { Gift } from "lucide-react";
import type { CSSProperties } from "react";

const SEGMENTS = [
  { fill: "var(--wheel-navy)", text: "var(--on-navy)" },
  { fill: "var(--wheel-sky)", text: "var(--on-sky)" },
  { fill: "var(--wheel-orange)", text: "var(--on-orange)" },
  { fill: "var(--wheel-cream)", text: "var(--on-cream)" },
  { fill: "var(--wheel-pine)", text: "var(--on-pine)" },
  { fill: "var(--wheel-berry)", text: "var(--on-berry)" },
];

const BULBS = Array.from({ length: 24 }, (_, index) => index);

interface RaffleWheelProps {
  participants: string[];
  rotation: number;
  isSpinning: boolean;
  spinDuration: number;
  onSpin: () => void;
  disabled: boolean;
}

function pointAt(radius: number, angle: number) {
  const radians = (angle * Math.PI) / 180;
  return {
    x: 320 + radius * Math.cos(radians),
    y: 320 + radius * Math.sin(radians),
  };
}

function segmentPath(startAngle: number, endAngle: number): string {
  const start = pointAt(278, endAngle);
  const end = pointAt(278, startAngle);
  const largeArc = endAngle - startAngle <= 180 ? 0 : 1;

  return [
    "M 320 320",
    `L ${start.x} ${start.y}`,
    `A 278 278 0 ${largeArc} 0 ${end.x} ${end.y}`,
    "Z",
  ].join(" ");
}

function WheelLabel({ name, index, count }: { name: string; index: number; count: number }) {
  const segmentAngle = 360 / count;
  const angle = -90 + index * segmentAngle;
  const position = pointAt(170, angle);
  const normalized = ((angle % 360) + 360) % 360;
  const flip = normalized > 90 && normalized < 270;
  const baseSize = count <= 4 ? 25 : count <= 8 ? 21 : count <= 14 ? 18 : 16;
  const fontSize = Math.max(11, Math.min(baseSize, 190 / Math.max(name.length * 0.54, 1)));
  const estimatedWidth = name.length * fontSize * 0.56;

  return (
    <text
      transform={`translate(${position.x} ${position.y}) rotate(${angle + (flip ? 180 : 0)})`}
      textAnchor="middle"
      dominantBaseline="middle"
      className="wheel-label"
      fill={SEGMENTS[index % SEGMENTS.length]?.text}
      fontSize={fontSize}
      textLength={estimatedWidth > 190 ? 190 : undefined}
      lengthAdjust="spacingAndGlyphs"
    >
      {name}
    </text>
  );
}

export function RaffleWheel({ participants, rotation, isSpinning, spinDuration, onSpin, disabled }: RaffleWheelProps) {
  const count = participants.length;
  const segmentAngle = count > 0 ? 360 / count : 360;
  const rotorStyle: CSSProperties = {
    transform: `rotate(${rotation}deg)`,
    transitionDuration: isSpinning ? `${spinDuration}ms` : "0ms",
  };

  return (
    <div className="wheel-shell">
      <div className="wheel-pointer" aria-hidden="true">
        <svg viewBox="0 0 64 70">
          <polygon points="32,66 7,15 57,15" fill="var(--pointer-color)" />
          <circle cx="32" cy="15" r="11" fill="var(--pointer-cap)" />
          <circle cx="32" cy="15" r="5" fill="var(--pointer-color)" />
        </svg>
      </div>

      <div className="wheel-rotor" style={rotorStyle}>
        <svg
          className="wheel-svg"
          viewBox="0 0 640 640"
          role="img"
          aria-label={`Ruleta con ${count} ${count === 1 ? "participante" : "participantes"}`}
        >
          <circle cx="320" cy="320" r="309" fill="var(--wheel-rim)" />
          <circle cx="320" cy="320" r="294" fill="var(--wheel-rim-inner)" />

          {BULBS.map((bulb) => {
            const position = pointAt(300, bulb * 15);
            return (
              <circle
                key={bulb}
                cx={position.x}
                cy={position.y}
                r="4.2"
                fill={bulb % 3 === 0 ? "var(--wheel-bulb-orange)" : "var(--wheel-bulb-light)"}
                aria-hidden="true"
              />
            );
          })}

          {count === 1 ? (
            <circle
              cx="320"
              cy="320"
              r="278"
              fill={SEGMENTS[0]?.fill}
              stroke="var(--wheel-divider)"
              strokeWidth="2"
            />
          ) : (
            participants.map((name, index) => {
              const startAngle = -90 - segmentAngle / 2 + index * segmentAngle;
              return (
                <path
                  key={name}
                  d={segmentPath(startAngle, startAngle + segmentAngle)}
                  fill={SEGMENTS[index % SEGMENTS.length]?.fill}
                  stroke="var(--wheel-divider)"
                  strokeWidth="2"
                />
              );
            })
          )}

          <circle cx="320" cy="320" r="278" fill="none" stroke="var(--wheel-inner-line)" strokeWidth="4" />
          <circle cx="320" cy="320" r="52" fill="var(--wheel-hub-ring)" />

          {count > 1 &&
            participants.map((name, index) => (
              <WheelLabel key={name} name={name} index={index} count={count} />
            ))}
        </svg>
      </div>

      <button
        type="button"
        className="wheel-hub"
        onClick={onSpin}
        disabled={disabled}
        aria-label={isSpinning ? "La ruleta está girando" : "Iniciar sorteo"}
        title={isSpinning ? "La ruleta está girando" : "Pulsa para girar"}
      >
        {isSpinning ? (
          <span className="wheel-hub-spinner" aria-hidden="true" />
        ) : (
          <Gift size={34} strokeWidth={1.8} aria-hidden="true" />
        )}
      </button>
      {count === 1 && <div className="wheel-single-name">{participants[0]}</div>}
    </div>
  );
}
