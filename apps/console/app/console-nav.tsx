"use client";

import {
  ClipboardCheck,
  Compass,
  Crosshair,
  Ellipsis,
  FileText,
  Gauge,
  Inbox,
  type LucideIcon,
  Scale,
  ScrollText,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type CSSProperties, type MouseEvent, useEffect, useRef, useState } from "react";
import { CARD_TITLE, STROKE } from "../src/controls";
import { useTravel } from "./segmented";
import { ThemeSwitch } from "./theme-control";

const items: { href: string; label: string; Icon: LucideIcon }[] = [
  { href: "/", label: "Start here", Icon: Compass },
  { href: "/inbox", label: "Inbox", Icon: Inbox },
  { href: "/attack", label: "Attack it yourself", Icon: Crosshair },
  { href: "/approvals", label: "Approvals", Icon: ClipboardCheck },
  { href: "/disputes", label: "Disputes", Icon: ShieldAlert },
  { href: "/decisions", label: "Decisions", Icon: Scale },
  { href: "/risk", label: "Risk desk", Icon: Gauge },
  { href: "/mandate", label: "Mandate", Icon: FileText },
  { href: "/audit", label: "Audit log", Icon: ScrollText },
];

// A phone's tab bar holds five: these four, then More, which opens the rest in a sheet.
const TABS = ["/", "/inbox", "/approvals", "/decisions"];
const tabs = items.filter((item) => TABS.includes(item.href));
const more = items.filter((item) => !TABS.includes(item.href));

// Every path starts with "/", so Start here is current on the start page only.
const isCurrent = (href: string, pathname: string) =>
  href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

const openCards = (count: number) => ` open ${count === 1 ? "card" : "cards"}`;
const track = (i: number, n: number) => ({ "--i": i, "--n": n }) as CSSProperties;

// Each page draws its own shell, so moving to another page mounts a new nav. The pill starts where
// the last one was and slides to the new row, as it would in one lasting window.
const lastAt = { side: -1, tabs: -1 };
function useSlide(nav: keyof typeof lastAt, at: number): number {
  const [shown, setShown] = useState(lastAt[nav] < 0 ? at : lastAt[nav]);
  useEffect(() => {
    lastAt[nav] = at;
    // One frame at the old place first, or there's nothing to slide from.
    const frame = requestAnimationFrame(() => setShown(at));
    return () => cancelAnimationFrame(frame);
  }, [nav, at]);
  return shown;
}

/** The sidebar's rows, or its strip of icons under 900px. Hidden on a phone, which has tabs. */
export function ConsoleNav({ openApprovals = null }: { openApprovals?: number | null }) {
  const pathname = usePathname();
  const at = items.findIndex((item) => isCurrent(item.href, pathname));
  const shown = useSlide("side", at);
  return (
    <nav aria-label="Console" className="mn-side" style={track(shown, items.length)}>
      {at >= 0 ? <span aria-hidden="true" className="mn-side__pill" /> : null}
      {items.map(({ href, label, Icon }) => {
        const count =
          href === "/approvals" && openApprovals !== null && openApprovals > 0
            ? openApprovals
            : null;
        return (
          <Link
            key={href}
            href={href}
            aria-current={isCurrent(href, pathname) ? "page" : undefined}
            data-tip={label}
          >
            <Icon strokeWidth={STROKE} aria-hidden="true" />
            <span className="mn-side__t">{label}</span>
            {count !== null ? (
              <>
                <span className="mn-side__count">
                  {count}
                  <span className="sr-only">{openCards(count)}</span>
                </span>
                <span aria-hidden="true" className="mn-badge cs-rail-only">
                  {count}
                </span>
              </>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}

/** The phone's tab bar, with a sheet behind More for the other pages and the theme. */
export function ConsoleTabs({ openApprovals = null }: { openApprovals?: number | null }) {
  const pathname = usePathname();
  const sheet = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const direct = tabs.findIndex((item) => isCurrent(item.href, pathname));
  const inMore = direct < 0 && more.some((item) => isCurrent(item.href, pathname));
  const at = open || inMore ? tabs.length : direct;
  const shown = useSlide("tabs", at);
  const moving = useTravel(shown);

  const show = () => {
    sheet.current?.showModal();
    setOpen(true);
  };
  const outside = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === event.currentTarget) event.currentTarget.close();
  };

  return (
    <div className="mn-tabs cs-tabs">
      <nav
        aria-label="Console tabs"
        className={`mn-tabs__bar ${moving ? "is-moving" : ""}`}
        style={track(shown, tabs.length + 1)}
      >
        {at >= 0 ? <span aria-hidden="true" className="mn-tabs__pill" /> : null}
        {tabs.map(({ href, label, Icon }, i) => (
          <Link key={href} href={href} aria-current={i === at ? "page" : undefined}>
            <span className="cs-tab-icon">
              <Icon strokeWidth={STROKE} aria-hidden="true" />
              {href === "/approvals" && openApprovals ? (
                <span className="mn-badge">
                  {openApprovals}
                  <span className="sr-only">{openCards(openApprovals)}</span>
                </span>
              ) : null}
            </span>
            {label}
          </Link>
        ))}
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-current={at === tabs.length ? "true" : undefined}
          onClick={show}
        >
          <span className="cs-tab-icon">
            <Ellipsis strokeWidth={STROKE} aria-hidden="true" />
          </span>
          More
        </button>
      </nav>
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: Escape closes a modal dialog natively; the click is only a press outside it */}
      <dialog
        ref={sheet}
        aria-labelledby="more-title"
        className="mn-dialog"
        onClick={outside}
        onClose={() => setOpen(false)}
      >
        <div aria-hidden="true" className="cs-grab" />
        <div className="mn-dialog__in">
          <h2 id="more-title" className={`px-3 ${CARD_TITLE}`}>
            More
          </h2>
          <div className="mn-side mt-1 w-full! bg-transparent! p-0! shadow-none!">
            {more.map(({ href, label, Icon }) => (
              <Link
                key={href}
                href={href}
                aria-current={isCurrent(href, pathname) ? "page" : undefined}
                onClick={() => sheet.current?.close()}
              >
                <Icon strokeWidth={STROKE} aria-hidden="true" />
                {label}
              </Link>
            ))}
          </div>
          <div className="cs-rule mt-2 flex items-center justify-between gap-4 px-3 pt-4">
            <span className="font-medium">Theme</span>
            <ThemeSwitch />
          </div>
        </div>
      </dialog>
    </div>
  );
}
