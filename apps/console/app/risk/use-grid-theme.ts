"use client";

import { useSyncExternalStore } from "react";
import { meniscusGridThemes } from "./grid-theme";

const QUERY = "(hover: hover) and (pointer: fine)";

function subscribe(onChange: () => void) {
  const query = matchMedia(QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** The grid theme for the pointer in use, as Meniscus's own sizes follow it. Browser only. */
export function useGridTheme() {
  const fine = useSyncExternalStore(
    subscribe,
    () => matchMedia(QUERY).matches,
    () => true,
  );
  return fine ? meniscusGridThemes.desktop : meniscusGridThemes.touch;
}
