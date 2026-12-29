import next from "eslint-config-next";

const config = [
  { ignores: [".next/**", "out/**", "pipeline/**", "public/**", "next-env.d.ts"] },
  ...next,
  // three.js objects are mutable by design; the scene code drives them imperatively inside frame callbacks
  { files: ["src/components/journey/**"], rules: { "react-hooks/immutability": "off", "react-hooks/refs": "off", "react/no-unknown-property": "off" } },
];
export default config;
