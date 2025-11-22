// src/core/combat.js
import { SHIP_STATS, SHIPS } from './config.js'
import { S, fmt } from './state.js'

// inamic generic pe baza coordonatelor (determinist, dar simplu)
export function mockDefenderFor(target){
  // Pentru început: generăm o planetă NPC realistă în funcție de coordonate
  const seed = ((target.g*1337) ^ (target.s*97) ^ target.p) % 9999;

  // Resurse disponibile la țintă
  const res = {
    M: 20000 + (seed % 15000),
    C: 12000 + (seed % 8000),
    D: 8000 + (seed % 6000)
  };

  // Nivel tehnologic randomizat (NPC)
  const tech = {
    Weapons: seed % 5,
    Armour: (seed >> 2) % 5,
    Defense: (seed >> 3) % 5,
    Espionage: (seed >> 1) % 4
  };

  // Nave
  const ships = {
    LightFighter: (seed % 10),
    HeavyFighter: (seed % 6),
    Battleship:   (seed % 3),
  };

  // Apărare
  const defs = {
    RocketLauncher: (seed % 20),
    LightLaser:     (seed % 10),
    HeavyLaser:     (seed % 8),
    GaussCannon:    (seed % 4)
  };

  return { res, tech, ships, defs };
}


// resurse simulate pe planetă, în funcție de coordonate
function fakeTargetResources(target){
  const seed = ((target.g || 1) * 1103515245 +
                (target.s || 1) * 12345 +
                (target.p || 1) * 2654435761) >>> 0

  const metal   = 8000  + (seed % 40000)
  const crystal = 4000  + ((seed >>> 3) % 25000)
  const deut    = 2000  + ((seed >>> 7) % 15000)

  return { M: metal, C: crystal, D: deut }
}

// cargo total al flotei (se bazează pe SHIPS.cargo; fallback 0)
function calcFleetCargoInternal(pack){
  return Object.entries(pack).reduce(
    (sum, [k, n]) => sum + (SHIPS[k]?.cargo || 0) * n,
    0
  )
}

export function resolveCombat(attackerPack, target){
  const defender = mockDefenderFor(target);

  // bonusuri tech
  const atkBonus = 1 + 0.1 * (S.resLv.Weapons || 0);
  const armBonus = 1 + 0.1 * (S.resLv.Armour || 0);
  const defBonus = 1 + 0.05 * (defender.tech.Defense || 0);

  // transformăm navele în obiecte cu HP individual
  function expand(pack, statsMultiplier){
    const arr = [];
    for (const [k,n] of Object.entries(pack)){
      const st = SHIP_STATS[k];
      if(!st) continue;
      for(let i=0;i<n;i++){
        arr.push({
          type:k,
          atk: st.atk * statsMultiplier,
          hp: st.hp * statsMultiplier,
          cargo: SHIPS[k].cargo || 0
        });
      }
    }
    return arr;
  }

  const attackers = expand(attackerPack, atkBonus);
  const defenders  = expand(defender.ships, armBonus);

  // Add defenses as units with fixed stats
  for(const [k,n] of Object.entries(defender.defs)){
    for(let i=0;i<n;i++){
      defenders.push({
        type:k,
        atk: 200 * defBonus,
        hp: 500 * defBonus,
        cargo: 0
      });
    }
  }

  // ------------------------
  //       ROUNDS (3)
  // ------------------------
  for (let round = 1; round <= 3; round++){
    if(attackers.length === 0 || defenders.length === 0) break;

    // atacatorii lovesc apărarea
    for(const a of attackers){
      if(defenders.length === 0) break;
      const targetIndex = Math.floor(Math.random() * defenders.length);
      defenders[targetIndex].hp -= a.atk;
      if(defenders[targetIndex].hp <= 0)
        defenders.splice(targetIndex, 1);
    }

    // apărarea ripostează
    for(const d of defenders){
      if(attackers.length === 0) break;
      const targetIndex = Math.floor(Math.random() * attackers.length);
      attackers[targetIndex].hp -= d.atk;
      if(attackers[targetIndex].hp <= 0)
        attackers.splice(targetIndex, 1);
    }
  }

  const win = defenders.length === 0;
  const losses = {};

  // Calcul pierderi atacator
  for(const [k,n] of Object.entries(attackerPack)){
    const surviving = attackers.filter(u=>u.type===k).length;
    losses[k] = n - surviving;
  }

  // Loot logic
  let loot = {M:0,C:0,D:0};
  if(win){
    let cargoTotal = attackers.reduce((s,u)=>s+u.cargo, 0);

    const take = (r, amount)=>{
      const t = Math.min(r, amount);
      return t;
    };

    // OGame style – 50% din fiecare
    let mLoot = Math.floor(defender.res.M * 0.5);
    let cLoot = Math.floor(defender.res.C * 0.5);
    let dLoot = Math.floor(defender.res.D * 0.5);

    // limitat la cargo
    const totalWanted = mLoot + cLoot + dLoot;

    if(totalWanted > cargoTotal){
      const ratio = cargoTotal / totalWanted;
      mLoot = Math.floor(mLoot * ratio);
      cLoot = Math.floor(cLoot * ratio);
      dLoot = Math.floor(dLoot * ratio);
    }

    loot = {M:mLoot, C:cLoot, D:dLoot};
  }

  return {
    win,
    losses,
    loot,
    defender
  };
}


// === Rapoarte de spionaj ===

export function generateSpyReport(target, intelLvl){
  const def = mockDefenderFor(target) // folosește deja mock-ul tău pentru țintă

  // nivel de spionaj al apărătorului (dacă nu există, considerăm 0)
  const defSpy = def.tech?.Espionage || 0
  const diff = intelLvl - defSpy

  // dacă ești cu mult sub nivelul lui -> misiune eșuată
  if(diff <= -2){
    return 'Misiune eșuată. Sonda a fost detectată și distrusă.'
  }

  let rep = ''

  // 1) RESURSE – întotdeauna vizibile dacă nu e eșuată
  rep += `<b>Resurse la țintă</b><br>`
  rep += `Metal: ${fmt(def.res.M)}<br>`
  rep += `Cristal: ${fmt(def.res.C)}<br>`
  rep += `Deuteriu: ${fmt(def.res.D)}<br>`

  // 2) APĂRARE – dacă diff >= 0
  if(diff >= 0){
    rep += `<br><b>Apărare detectată</b><br>`
    const defs = def.defs || {}
    const entries = Object.entries(defs).filter(([,v])=>v>0)
    if(entries.length === 0){
      rep += 'Nicio apărare semnificativă detectată.<br>'
    }else{
      for(const [k,v] of entries){
        const name = (DEF[k]?.name) || k
        rep += `${name}: ${v}<br>`
      }
    }
  }

  // 3) FLOTĂ – dacă diff >= 1
  if(diff >= 1){
    rep += `<br><b>Flotă detectată</b><br>`
    const ships = def.ships || {}
    const entries = Object.entries(ships).filter(([,v])=>v>0)
    if(entries.length === 0){
      rep += 'Nicio navă în orbită.<br>'
    }else{
      for(const [k,v] of entries){
        const name = (SHIPS[k]?.name) || k
        rep += `${name}: ${v}<br>`
      }
    }
  }

  // 4) TEHNOLOGII – dacă diff >= 2
  if(diff >= 2){
    rep += `<br><b>Tehnologii detectate</b><br>`
    const tech = def.tech || {}
    for(const [k,v] of Object.entries(tech)){
      rep += `${k}: nivel ${v}<br>`
    }
  }

  // 5) mic comentariu de risc / calitatea infos
  rep += `<br><span class="hint">Diferență spionaj (tu - țintă): ${diff}. `
  if(diff < 0){
    rep += `Informațiile pot fi incomplete, risc crescut de detectare.</span>`
  }else if(diff === 0){
    rep += `Informații rezonabil de precise.</span>`
  }else{
    rep += `Informații detaliate, risc redus de detectare.</span>`
  }

  return rep
}

