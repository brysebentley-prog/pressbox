type Variant = "default" | "gold" | "teal" | "red" | "purple";

const variantStyles: Record<Variant, string> = {
  default: "bg-elevated text-text-muted",
  gold: "bg-gold/15 text-gold",
  teal: "bg-teal/15 text-teal",
  red: "bg-red/15 text-red",
  purple: "bg-purple/15 text-purple",
};

interface BadgeProps {
  variant?: Variant;
  children: React.ReactNode;
  className?: string;
}

export function Badge({ variant = "default", children, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
