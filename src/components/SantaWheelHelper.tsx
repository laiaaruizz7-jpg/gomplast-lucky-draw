interface SantaWheelHelperProps {
  isSpinning: boolean;
}

export function SantaWheelHelper({ isSpinning }: SantaWheelHelperProps) {
  return (
    <div className={`santa-helper${isSpinning ? " is-spinning" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 180 230" role="presentation">
        <defs>
          <linearGradient id="santa-coat" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor="#d94343" />
            <stop offset="1" stopColor="#922b36" />
          </linearGradient>
        </defs>
        <ellipse cx="92" cy="218" rx="54" ry="8" fill="#071326" opacity=".35" />
        {/* Legs and boots */}
        <path d="M66 176 L62 205 Q54 215 43 215 L43 222 L88 222 L91 211 L88 178Z" fill="#26354b" />
        <path d="M105 176 L111 207 Q119 215 132 215 L134 222 L91 222 L85 211 L84 178Z" fill="#26354b" />
        <path d="M43 211 Q61 207 88 215 L88 224 L40 224 Q34 219 43 211Z" fill="#171d2a" />
        <path d="M91 215 Q116 207 135 211 Q145 219 137 224 L91 224Z" fill="#171d2a" />
        {/* Body */}
        <path d="M49 105 Q88 88 126 107 L139 183 Q91 201 43 183Z" fill="url(#santa-coat)" stroke="#762a34" strokeWidth="3" />
        <path d="M48 143 Q91 153 135 143 L139 183 Q91 201 43 183Z" fill="#b8323c" />
        <path d="M88 111 L88 190" stroke="#f7e9d8" strokeWidth="8" strokeLinecap="round" />
        <circle cx="89" cy="139" r="4" fill="#f7d58a" />
        <circle cx="89" cy="163" r="4" fill="#f7d58a" />
        <path d="M43 179 Q91 191 139 179 L140 191 Q91 205 42 191Z" fill="#f5eee4" />
        <rect x="78" y="181" width="25" height="13" rx="3" fill="#e7a63c" />
        {/* Head and beard */}
        <path d="M57 69 Q58 34 91 33 Q126 34 126 70 L122 111 Q111 143 91 145 Q68 140 57 111Z" fill="#f1c49b" />
        <path d="M53 80 Q50 109 66 130 Q78 148 92 150 Q111 145 125 124 Q137 103 126 78 Q119 99 108 102 Q89 109 71 99Z" fill="#fff4e8" />
        <path d="M65 76 Q75 68 84 77" fill="none" stroke="#55352f" strokeWidth="3" strokeLinecap="round" />
        <path d="M98 77 Q108 68 117 76" fill="none" stroke="#55352f" strokeWidth="3" strokeLinecap="round" />
        <circle cx="76" cy="82" r="3" fill="#342b2b" />
        <circle cx="106" cy="82" r="3" fill="#342b2b" />
        <path d="M85 94 Q91 99 97 94" fill="none" stroke="#9e5549" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M66 96 Q90 111 116 96 Q111 125 91 130 Q72 124 66 96Z" fill="#fffaf2" />
        {/* Hat */}
        <path d="M54 57 Q57 10 101 10 Q127 12 137 58 Q103 43 54 57Z" fill="#c9343f" />
        <path d="M54 55 Q94 42 138 56 L137 69 Q94 57 53 69Z" fill="#fff4e8" />
        <circle cx="103" cy="12" r="13" fill="#fff4e8" />
        {/* Far arm */}
        <path d="M124 119 Q151 132 151 159" fill="none" stroke="#a92e39" strokeWidth="19" strokeLinecap="round" />
        <path d="M145 153 Q158 147 165 159 Q170 173 156 180 Q142 181 139 168Z" fill="#fff4e8" />
        {/* Near arm: animated toward the wheel */}
        <g className="santa-arm">
          <path d="M56 119 Q34 126 22 137" fill="none" stroke="#c63a43" strokeWidth="20" strokeLinecap="round" />
          <path d="M20 126 Q7 124 4 136 Q1 151 15 155 Q29 156 34 143 Q35 131 20 126Z" fill="#fff4e8" />
          <path d="M12 137 Q20 141 26 135" fill="none" stroke="#e8d8c8" strokeWidth="3" strokeLinecap="round" />
        </g>
      </svg>
    </div>
  );
}
