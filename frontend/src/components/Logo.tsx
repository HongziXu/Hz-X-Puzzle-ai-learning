import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="inline-flex items-center text-[var(--violet)] no-underline">
      <span className={compact ? "text-xl font-black tracking-tight" : "text-3xl font-black tracking-tight"}>
        Puzzle
      </span>
    </Link>
  );
}
