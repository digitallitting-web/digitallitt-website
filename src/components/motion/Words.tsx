import type { CSSProperties } from "react";

/** A headline whose words rise into place one after another. It stays plain text for readers and search engines. */
export const Words = ({ children, from = 0 }: { children: string; from?: number }) => children.split(" ").map((w, i) => (
  <span key={i}>{i > 0 && " "}<span className="w"><span style={{ "--i": i + from } as CSSProperties}>{w}</span></span></span>
));
