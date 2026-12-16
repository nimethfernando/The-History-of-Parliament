interface PortcullisEmblemProps {
  className?: string;
}

export function PortcullisEmblem({ className = "w-9 h-9" }: PortcullisEmblemProps) {
  return (
    <svg
      viewBox="0 0 44 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Crowned Portcullis Archival Crest */}
      <path
        d="M12 10L16 5L22 9L28 5L32 10H12Z"
        fill="currentColor"
        opacity="0.9"
      />
      <rect x="9" y="13" width="26" height="3" fill="currentColor" />
      <rect x="9" y="21" width="26" height="2.6" fill="currentColor" />
      <rect x="9" y="29" width="26" height="2.6" fill="currentColor" />
      <rect x="11" y="13" width="2.8" height="24" fill="currentColor" />
      <rect x="17.5" y="13" width="2.8" height="24" fill="currentColor" />
      <rect x="24" y="13" width="2.8" height="24" fill="currentColor" />
      <rect x="30.5" y="13" width="2.8" height="24" fill="currentColor" />
      <path d="M11 37L12.4 43L13.8 37H11Z" fill="currentColor" />
      <path d="M17.5 37L18.9 43L20.3 37H17.5Z" fill="currentColor" />
      <path d="M24 37L25.4 43L26.8 37H24Z" fill="currentColor" />
      <path d="M30.5 37L31.9 43L33.3 37H30.5Z" fill="currentColor" />
      <path
        d="M6 16C6 16 4 21 6 26M38 16C38 16 40 21 38 26"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
