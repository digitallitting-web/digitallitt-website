"use client";
import { useSyncExternalStore } from "react";
import { setMode } from "./mode";

const noop = () => () => {};
type Mode = "pending" | "cinematic" | "lite";
export const useMode = (): Mode => useSyncExternalStore<Mode>(noop, () => (document.documentElement.dataset.cinematic !== undefined ? "cinematic" : "lite"), () => "pending");
const useWide = () => useSyncExternalStore(noop, () => matchMedia("(min-width: 900px)").matches, () => false);

/** lets people switch between the two versions; shown in the footer */
export function ModeSwitch() {
  const mode = useMode(), wide = useWide();
  if (!wide || mode === "pending") return null;
  return <button type="button" className="py-2 hover:text-white" onClick={() => setMode(mode === "cinematic" ? "light" : "full")}>{mode === "cinematic" ? "Use the light version" : "Use the 3D version"}</button>;
}
