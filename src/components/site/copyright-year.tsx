"use client";
import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/** Rendered on the client so the static shell never bakes in a stale year. */
export function CopyrightYear() {
  const year = useSyncExternalStore(subscribe, () => new Date().getFullYear(), () => null);
  return <span>{year ?? ""}</span>;
}
