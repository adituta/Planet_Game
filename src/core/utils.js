// src/core/utils.js
export const byId = (id) => document.getElementById(id)

export function s2hms(s){
  s = Math.max(0, Math.ceil(s))
  const h = Math.floor(s/3600)
  const m = Math.floor((s%3600)/60)
  const ss = s%60
  return (h ? `${h}h ` : '') + (m ? `${m}m ` : '') + `${ss}s`
}
