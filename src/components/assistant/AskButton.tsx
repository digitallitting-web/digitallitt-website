"use client";
import type { ReactNode } from "react";
import { openAssistant } from "@/lib/assistant/open";

export function AskButton({ children, className, place, question, tab = "chat" }: { children: ReactNode; className?: string; place: string; question?: string; tab?: "chat" | "whatsapp" }) {
  return <button type="button" className={className} onClick={() => openAssistant({ tab, question, place })}>{children}</button>;
}
