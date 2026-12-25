import { u } from "@/data/url";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={u("/logo.png")} alt="" className={cn("h-10 w-auto shrink-0", className)} />;
}

export function Logo({ className, tagline = false }: { name?: string; className?: string; tone?: "light" | "dark"; tagline?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="text-[1.25rem] font-extrabold">Elaaf Enterprises</span>
    </span>
  );
}
