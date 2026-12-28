"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { STROKE } from "../src/controls";

// Meniscus's Segmented: a white thumb slides between two to four views of the same content, and
// turns to clear glass for the 190ms it's on the move (Meniscus Design/guides/2 motion.md).

/** True for 190ms after `at` changes, and never when the visitor asked for less motion. */
export function useTravel(at: number): boolean {
  const [moving, setMoving] = useState(false);
  const last = useRef(at);
  useEffect(() => {
    if (last.current === at) return;
    last.current = at;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setMoving(true);
    const timer = setTimeout(() => setMoving(false), 190);
    return () => clearTimeout(timer);
  }, [at]);
  return moving;
}

const track = (n: number, i: number) => ({ "--n": n, "--i": Math.max(0, i) }) as CSSProperties;

type Option<Value extends string> = {
  value: Value;
  label: string;
  Icon?: LucideIcon;
  /** Shows the icon alone; the label names it for screen readers and in its tooltip. */
  iconOnly?: boolean;
};

export function Segmented<Value extends string>({
  label,
  options,
  value,
  onChange,
  disabled = false,
  className = "",
}: {
  label: string;
  options: readonly Option<Value>[];
  value: Value;
  onChange: (value: Value) => void;
  disabled?: boolean;
  className?: string;
}) {
  const at = options.findIndex((option) => option.value === value);
  const moving = useTravel(at);
  return (
    <fieldset
      aria-label={label}
      disabled={disabled}
      style={track(options.length, at)}
      className={`mn-seg ${moving ? "is-moving" : ""} ${className}`}
    >
      <span aria-hidden="true" className="mn-seg__thumb" />
      {options.map(({ value: own, label: name, Icon, iconOnly }) => (
        <button
          key={own}
          type="button"
          aria-pressed={own === value}
          aria-label={iconOnly ? name : undefined}
          onClick={() => onChange(own)}
          {...(iconOnly ? { "data-tip": name, "data-tip-side": "above" } : {})}
        >
          {Icon ? <Icon strokeWidth={STROKE} aria-hidden="true" /> : null}
          {iconOnly ? null : name}
        </button>
      ))}
    </fieldset>
  );
}

/** The same control when each view has its own address, so the back button works. */
export function SegmentedLinks({
  label,
  items,
  className = "",
}: {
  label: string;
  items: readonly { href: string; label: ReactNode; count?: ReactNode; current: boolean }[];
  className?: string;
}) {
  const at = items.findIndex((item) => item.current);
  const moving = useTravel(at);
  return (
    <nav
      aria-label={label}
      style={track(items.length, at)}
      className={`mn-seg ${moving ? "is-moving" : ""} ${className}`}
    >
      <span aria-hidden="true" className="mn-seg__thumb" />
      {items.map((item) => (
        <Link key={item.href} href={item.href} aria-current={item.current ? "page" : undefined}>
          {item.label}
          {item.count !== undefined ? <span className="cs-count">{item.count}</span> : null}
        </Link>
      ))}
    </nav>
  );
}
