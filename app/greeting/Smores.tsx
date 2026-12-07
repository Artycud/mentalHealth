/**
 * An S'more, in the booth's flat ink-and-fill style: a cracker, a marshmallow
 * toasted gold on top, a square of chocolate, and a cracker to close it (the order
 * they are stacked at the stall). Steam rises off it.
 */
export function Smores() {
  const ink = '#1B2B5E';
  return (
    <svg viewBox="0 0 220 220" aria-hidden="true">
      {/* the bottom cracker */}
      <g transform="translate(0 4)">
        <rect x="26" y="156" width="168" height="26" rx="6" fill="#E5B873" stroke={ink} strokeWidth="4" />
        <g fill={ink} opacity="0.55">
          <circle cx="56" cy="169" r="2.4" />
          <circle cx="86" cy="169" r="2.4" />
          <circle cx="116" cy="169" r="2.4" />
          <circle cx="146" cy="169" r="2.4" />
          <circle cx="170" cy="169" r="2.4" />
        </g>
      </g>
      {/* the marshmallow, puffed out at the sides and toasted on top */}
      <path
        d="M34 156 Q22 130 40 116 Q44 100 70 104 Q110 94 150 104 Q176 100 180 116 Q198 130 186 156 Z"
        fill="#FFF8EC"
        stroke={ink}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M46 114 Q70 100 108 102 Q150 100 174 114 Q150 124 108 122 Q70 124 46 114 Z" fill="#F2B24C" opacity="0.85" />
      {/* the chocolate, melting down over the marshmallow */}
      <path
        d="M44 98 H176 V116 Q166 124 160 114 Q152 132 142 114 Q128 128 118 114 Q106 130 94 114 Q84 126 74 114 Q62 124 54 114 Q48 114 44 116 Z"
        fill="#6B3D22"
        stroke={ink}
        strokeWidth="4"
        strokeLinejoin="round"
      />
      <path d="M58 104 H92 M118 104 H148" stroke="#A56A40" strokeWidth="4" strokeLinecap="round" />
      {/* the top cracker, a little crooked */}
      <g transform="rotate(-5 110 80)">
        <rect x="34" y="66" width="152" height="28" rx="6" fill="#EBC283" stroke={ink} strokeWidth="4" />
        <g fill={ink} opacity="0.55">
          <circle cx="62" cy="80" r="2.4" />
          <circle cx="92" cy="80" r="2.4" />
          <circle cx="122" cy="80" r="2.4" />
          <circle cx="152" cy="80" r="2.4" />
        </g>
      </g>
      {/* steam */}
      <g fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.85">
        <path d="M84 52 q-8 -10 0 -20 q8 -10 0 -20" />
        <path d="M118 48 q-8 -10 0 -20 q8 -10 0 -20" />
        <path d="M152 52 q-8 -10 0 -20 q8 -10 0 -20" />
      </g>
    </svg>
  );
}
