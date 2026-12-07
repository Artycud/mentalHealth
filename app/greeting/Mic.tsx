/** A microphone in the same cut paper as the ice cream: a riso-blue head, a marigold band, notes. */
export function Mic() {
  return (
    <svg viewBox="0 0 220 320" aria-hidden="true">
      <g transform="rotate(-16 110 170)">
        <path d="M92 150 L128 150 L120 300 Q110 312 100 300 Z" fill="var(--ink)" />
        <rect x="80" y="134" width="60" height="26" rx="8" fill="var(--sunflower)" />
        <circle cx="110" cy="92" r="54" fill="var(--riso-blue)" />
        <g stroke="var(--paper)" strokeWidth="3" opacity="0.45" strokeLinecap="round">
          <path d="M70 70 Q110 58 150 70" fill="none" />
          <path d="M60 94 Q110 82 160 94" fill="none" />
          <path d="M68 118 Q110 106 152 118" fill="none" />
          <path d="M92 42 Q86 92 94 142" fill="none" />
          <path d="M128 42 Q134 92 126 142" fill="none" />
        </g>
        <circle cx="90" cy="70" r="10" fill="var(--paper)" opacity="0.7" />
      </g>
      <g fill="var(--riso-pink)">
        <path d="M168 40 L196 32 L196 78" stroke="var(--riso-pink)" strokeWidth="6" fill="none" strokeLinejoin="round" />
        <ellipse cx="186" cy="80" rx="11" ry="8" />
        <path d="M26 150 L26 108 L44 104" stroke="var(--riso-pink)" strokeWidth="6" fill="none" strokeLinejoin="round" />
        <ellipse cx="17" cy="152" rx="10" ry="7.5" />
      </g>
    </svg>
  );
}
