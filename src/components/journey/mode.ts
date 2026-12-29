/**
 * Decides which version of the journey a visitor gets, before the first paint (runs inline in <head>).
 * Cinematic: a landscape screen of 1024px or more, WebGL 2, enough memory, motion allowed. Everyone else gets the light version,
 * which is a separate composition, not a scaled-down one. A visitor's own choice always wins.
 */
export const MODE_KEY = "digitallitt-experience";
export const modeScript = `(function(d){try{var q=new URLSearchParams(location.search).get("experience"),s=q||localStorage.getItem("${MODE_KEY}"),m=function(x){return matchMedia(x).matches};
var ok=m("(min-width:1024px) and (min-aspect-ratio:6/5)")&&!m("(prefers-reduced-motion: reduce)")&&!(navigator.deviceMemory&&navigator.deviceMemory<4)&&!(navigator.connection&&navigator.connection.saveData);
if(s==="light")ok=false;else if(s==="full"&&m("(min-width:900px)"))ok=true;
if(ok){var c=document.createElement("canvas"),g=c.getContext("webgl2");ok=!!g;var e=g&&g.getExtension("WEBGL_lose_context");if(e)e.loseContext()}
if(ok)d.dataset.cinematic=""}catch(e){}})(document.documentElement)`;

export const setMode = (m: "full" | "light") => {
  try { localStorage.setItem(MODE_KEY, m); } catch {}
  const u = new URL(location.href);
  u.searchParams.delete("experience");
  u.hash = "";
  location.assign(u.toString());
};
