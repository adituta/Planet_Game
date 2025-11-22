// src/core/config.js
export const PROD = {
  IronMine: { name: 'Mină de fier', base: 20, growth: 1.2, energy: 2, kind: 'prod', baseTime: 8, cost: { M: 60, C: 15, D: 0 }, icon:"assets/icons/buildings/ironmine.webp"},
  CrystalMine:   {name:'Mină de cristal',   base:12, growth:1.2,  energy:2,   kind:'prod',   baseTime: 8,  cost:{M:48,C:24,D:0}, icon:"assets/icons/buildings/crystalmine.webp"},
  DeutSynth:     {name:'Sintetizator Deuteriu', base:6, growth:1.2, energy:3, kind:'prod',   baseTime:10, cost:{M:100,C:50,D:0}, icon:"assets/icons/buildings/deutsynth.webp"},
  SolarPlant:    {name:'Uzina Solară',      base:20, growth:1.25,             kind:'energy', baseTime: 6,  cost:{M:80,C:30,D:0}, icon:"assets/icons/buildings/solarplant.webp"},
  FusionReactor: {name:'Reactor de Fuziune', base:35,growth:1.2,              kind:'energy', baseTime:14, cost:{M:900,C:360,D:160}, deutUse:2, icon:"assets/icons/buildings/fusionreactor.webp"},
  MetalStorage:  {name:'Stocare fier',      baseCap:10000, growth:1.8, baseTime:5,  cost:{M:100,C:0,D:0}, icon:"assets/icons/buildings/metalstorage.webp"},
  CrystalStorage:{name:'Stocare cristal',   baseCap:8000,  growth:1.8, baseTime:5,  cost:{M:80,C:50,D:0}, icon:"assets/icons/buildings/crystalstorage.webp"},
  DeutStorage:   {name:'Stocare deuteriu',  baseCap:6000,  growth:1.8, baseTime:5,  cost:{M:60,C:60,D:0}, icon:"assets/icons/buildings/deutstorage.webp"},
}

export const FAC = {
  RobotFactory:  {name:'Uzina de roboți',  baseTime:12, cost:{M:400,C:120,D:0}, icon:"assets/icons/facilities/robotfactory.webp"},
  Shipyard:      {name:'Șantier Naval',    baseTime:14, cost:{M:500,C:250,D:80}, icon:"assets/icons/facilities/shipyard.webp"},
  ResearchLab:   {name:'Laborator Cercetare', baseTime:14, cost:{M:400,C:300,D:150}, icon:"assets/icons/facilities/researchlab.webp"},
  MissileSilo:   {name:'Siloz Rachete',    baseTime:10, cost:{M:600,C:400,D:0}, cap:10, icon:"assets/icons/facilities/missilesilo.webp"},
}


export const RES = {
  Energy:{name:'Energie', desc:'+5% energie / nivel', cost:{M:300,C:200,D:0}, icon:"assets/icons/research/energy.webp"},
  Laser:{name:'Laser', desc:'+5% dmg laser / nivel', cost:{M:200,C:200,D:0}, icon:"assets/icons/research/laser.webp"},
  Plasma:{name:'Plasma', desc:'+5% dmg plasma / nivel', cost:{M:800,C:500,D:200}, icon:"assets/icons/research/plasma.webp"},
  Weapons:{name:'Armament', desc:'+10% atac / nivel', cost:{M:400,C:200,D:100}, icon:"assets/icons/research/weapons.webp"},
  Defense:{name:'Defensivă', desc:'-5% daune / nivel', cost:{M:300,C:300,D:200}, icon:"assets/icons/research/defense.webp"},
  Armour:{name:'Blindaj', desc:'+10% integritate / nivel', cost:{M:300,C:150,D:200}, icon:"assets/icons/research/armour.webp"},
  Combustion:{name:'Motor combustie', desc:'+viteză nave ușoare', cost:{M:200,C:100,D:50}, icon:"assets/icons/research/combustion.webp"},
  Impulse:{name:'Motor cu impuls', desc:'+viteză medie', cost:{M:400,C:200,D:100}, icon:"assets/icons/research/impulse.webp"},
  Hyper:{name:'Motor nuclear', desc:'+viteză mare', cost:{M:800,C:400,D:200}, icon:"assets/icons/research/hyper.webp"},
  Espionage:{name:'Spionaj', desc:'+informații misiune', cost:{M:200,C:100,D:100}, icon:"assets/icons/research/espionage.webp"},
  Computers:{name:'Calculatoare', desc:'+sloturi flotă, -timp șantier', cost:{M:400,C:300,D:0}, icon:"assets/icons/research/computers.webp"},
}


// === Nave ===
// cargo = capacitatea de transport
// fuel  = consumul deuteriu per 10.000 distanță (valorile le poți schimba mai târziu)
export const SHIPS = {
  LightFighter:{name:'Light fighter', spd:8000, baseTime:6,  cost:{M:3000,C:1000,D:0}, cargo:500, fuel:20, icon:"assets/icons/ships/lightfighter.webp"},
  HeavyFighter:{name:'Heavy fighter', spd:10000,baseTime:10, cost:{M:6000,C:4000,D:0}, cargo:1000, fuel:40, icon:"assets/icons/ships/heavyfighter.webp"},
  Battleship:  {name:'Battleship',    spd:8000, baseTime:20, cost:{M:12000,C:6000,D:2000}, cargo:1500, fuel:80, icon:"assets/icons/ships/battleship.webp"},
  Bomber:      {name:'Bomber',        spd:5000, baseTime:22, cost:{M:20000,C:10000,D:6000}, cargo:750, fuel:120, icon:"assets/icons/ships/bomber.webp"},
  Destroyer:   {name:'Destroyer',     spd:5000, baseTime:26, cost:{M:28000,C:15000,D:8000}, cargo:2000, fuel:160, icon:"assets/icons/ships/destroyer.webp"},
  Probe:       {name:'Proba spionaj', spd:100000,baseTime:2, cost:{M:1000,C:1000,D:0}, cargo:10, fuel:5, icon:"assets/icons/ships/probe.webp"},
}


export const DEF = {
  SmallShield:{name:'Scut planetar mic', baseTime:20, cost:{M:10000,C:8000,D:2000}, icon:"assets/icons/defense/smallshield.webp"},
  LargeShield:{name:'Scut planetar mare',baseTime:30, cost:{M:20000,C:16000,D:4000}, icon:"assets/icons/defense/largeshield.webp"},
  RocketLauncher:{name:'Lansator rachete', baseTime:5,  cost:{M:2000,C:0,D:0}, icon:"assets/icons/defense/rocketlauncher.webp"},
  LightLaser:{name:'Tun laser ușor', baseTime:6, cost:{M:1500,C:500,D:0}, icon:"assets/icons/defense/lightlaser.webp"},
  HeavyLaser:{name:'Tun laser greu', baseTime:8, cost:{M:6000,C:2000,D:0}, icon:"assets/icons/defense/heavylaser.webp"},
  PlasmaTurret:{name:'Turelă cu plasma', baseTime:14, cost:{M:20000,C:15000,D:2000}, icon:"assets/icons/defense/plasmaturret.webp"},
  ABM:{name:'Rachete balistice (antirachetă)', baseTime:3, cost:{M:8000,C:2000,D:0}, icon:"assets/icons/defense/abm.webp"},
  GaussCannon:{name:'Tun Gauss', baseTime:12, cost:{M:8000,C:5000,D:2000}, icon:"assets/icons/defense/gausscannon.webp"},
}


// ======== ATAC CU RACHETE INTERPLANETARE (CONFIG) ========
const MISSILE_DEF_HP = {
  RocketLauncher:2000,
  LightLaser:2000,
  HeavyLaser:8000,
  GaussCannon:35000,
  PlasmaTurret:100000,
  SmallShield:20000,
  LargeShield:50000,
}
const DMG_PER_IPM = 12000 // damage aproximativ produs de o rachetă asupra apărării

export const SHIP_STATS = {
  LightFighter:{atk:50,  hp:400,  speedClass:'comb'},
  HeavyFighter:{atk:150, hp:1000, speedClass:'imp'},
  Battleship:  {atk:400, hp:2700, speedClass:'hyp'},
  Bomber:      {atk:500, hp:5000, speedClass:'hyp'},
  Destroyer:   {atk:700, hp:6000, speedClass:'hyp'},
  Probe:       {atk:0,   hp:100,  speedClass:'comb'},
}

export const SPEED_TECH_MAP = {
  comb:'Combustion',
  imp:'Impulse',
  hyp:'Hyper',
}
