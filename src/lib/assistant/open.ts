"use client";
/** Lets any button on the page open the assistant, optionally with a question to ask straight away. */
export type Request = { tab: "chat" | "whatsapp"; question?: string; place: string };
let listener: ((r: Request) => void) | undefined;
export const openAssistant = (r: Request) => listener?.(r);
export const onOpen = (fn: (r: Request) => void) => { listener = fn; return () => void (listener = undefined); };
