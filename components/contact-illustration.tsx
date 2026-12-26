export default function ContactIllustration() {
  return (
    <svg
      className="w-20 shrink-0 md:mt-4 md:w-32"
      viewBox="0 0 136 92"
      aria-hidden="true"
      fill="currentColor"
      strokeLinejoin="round"
    >
      <path
        d="M24 4H68Q89 4 89 25V35Q89 56 68 56H30L10 67L14 54Q3 49 3 35V25Q3 4 24 4Z"
        stroke="currentColor"
        strokeWidth="2.5"
        fillOpacity=".08"
      />
      <g className="contact-typing">
        <circle cx="26" cy="30" r="4.5" />
        <circle cx="44" cy="30" r="4.5" />
        <circle cx="62" cy="30" r="4.5" />
      </g>
      <g className="contact-reply" stroke="var(--card-paper)">
        <path
          d="M79 34H112Q133 34 133 55V59Q133 71 123 76L127 89L109 80H79Q59 80 59 60V54Q59 34 79 34Z"
          strokeWidth="4"
        />
        <path
          className="contact-check"
          d="m85 57 7 7 15-15"
          fill="none"
          strokeWidth="4.5"
          strokeLinecap="round"
          pathLength="1"
        />
      </g>
    </svg>
  );
}
