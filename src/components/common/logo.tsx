import Image from "next/image";

type LogoProps = {
  variant?: "light" | "dark";
  className?: string;
  priority?: boolean;
};

export function Logo({ variant = "light", className = "", priority = false }: LogoProps) {
  return (
    <span
      className={`inline-flex shrink-0 overflow-hidden rounded-md ${variant === "dark" ? "bg-brand-white p-1.5" : "bg-brand-white"} ${className}`}
    >
      <Image
        src="/brand/terviq-logo.png"
        alt="Terviq Technologies"
        width={7680}
        height={2558}
        priority={priority}
        className="h-auto w-full object-contain"
        sizes="(max-width: 640px) 132px, 176px"
      />
    </span>
  );
}
