interface EmblemProps {
  className?: string;
  variant?: "black" | "white";
}

export function PortcullisEmblem({
  className = "w-11 h-11",
  variant = "black",
}: EmblemProps) {
  const src =
    variant === "white"
      ? "/images/century-fellowship-logo-white.png"
      : "/images/century-fellowship-logo-black.png";

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      className={`${className} object-contain shrink-0 select-none`}
    />
  );
}
