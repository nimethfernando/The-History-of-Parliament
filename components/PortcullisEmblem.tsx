interface EmblemProps {
  className?: string;
}

export function PortcullisEmblem({ className = "w-10 h-10" }: EmblemProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Anonymous Century Fellowship Society Seal: Archival Folio & Compass Arch */}
      <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="24" cy="24" r="15.5" stroke="currentColor" strokeWidth="1" opacity="0.55" />
      <path
        d="M15 31V19C15 14.5 19 11.5 24 11.5C29 11.5 33 14.5 33 19V31"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M13 31H35M24 11.5V34.5M18.5 21.5H29.5M18.5 26H29.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}
