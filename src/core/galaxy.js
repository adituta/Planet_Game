// src/core/galaxy.js

// momentan mock local — poți schimba ușor să cheme backend mai târziu
export async function fetchGalaxy(g, s){
  const planets = Array.from({ length: 10 }, (_, i) => ({
    g,
    s,
    p: i + 1,
    name: `Planeta ${i + 1}`,
    owner: `NPC-${g}-${s}-${i + 1}`,
    power: Math.floor(100 + Math.random() * 900),
  }))
  return { planets }
}
