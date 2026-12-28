"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { button, STROKE } from "../src/controls";
import { Segmented } from "./segmented";

type Theme = "system" | "light" | "dark";

const options = [
  { value: "system", label: "System theme", Icon: Monitor, iconOnly: true },
  { value: "light", label: "Light theme", Icon: Sun, iconOnly: true },
  { value: "dark", label: "Dark theme", Icon: Moon, iconOnly: true },
] as const;

function savedTheme(): Theme {
  try {
    const saved = localStorage.getItem("theme");
    return saved === "light" || saved === "dark" ? saved : "system";
  } catch {
    return "system";
  }
}

function applyTheme(theme: Theme) {
  const dark =
    theme === "system" ? matchMedia("(prefers-color-scheme: dark)").matches : theme === "dark";
  document.documentElement.classList.toggle("dark", dark);
}

// The saved choice, and following the system while there isn't one. "System" clears it.
function useTheme(): [Theme, (next: Theme) => void] {
  const [theme, setTheme] = useState<Theme>("system");

  useEffect(() => {
    setTheme(savedTheme());
  }, []);

  useEffect(() => {
    if (theme !== "system") return;
    const query = matchMedia("(prefers-color-scheme: dark)");
    const follow = () => applyTheme("system");
    query.addEventListener("change", follow);
    return () => query.removeEventListener("change", follow);
  }, [theme]);

  function choose(next: Theme) {
    setTheme(next);
    try {
      if (next === "system") localStorage.removeItem("theme");
      else localStorage.setItem("theme", next);
    } catch {
      // Storage can be blocked; the choice still applies to this page.
    }
    applyTheme(next);
  }

  return [theme, choose];
}

/** System, light or dark. */
export function ThemeSwitch() {
  const [theme, choose] = useTheme();
  return (
    <Segmented
      label="Theme"
      options={options}
      value={theme}
      onChange={choose}
      className="mn-seg--icons"
    />
  );
}

/** The sidebar's theme switch, or one round button that steps through it on the icon strip. */
export function ThemeControl() {
  const [theme, choose] = useTheme();
  const at = options.findIndex((option) => option.value === theme);
  const { label, Icon } = options[at] ?? options[0];
  const next = options[(at + 1) % options.length] ?? options[0];
  return (
    <>
      <div className="cs-side-only">
        <Segmented
          label="Theme"
          options={options}
          value={theme}
          onChange={choose}
          className="mn-seg--icons"
        />
      </div>
      <button
        type="button"
        aria-label={`${label}. Switch to ${next.label.toLowerCase()}`}
        data-tip={label}
        onClick={() => choose(next.value)}
        className={`${button("bare", "icon")} cs-rail-only`}
      >
        <Icon strokeWidth={STROKE} aria-hidden="true" />
      </button>
    </>
  );
}
