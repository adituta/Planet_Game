// src/core/state.js
const STORAGE_KEY = 'PlanetGame.v4'

export const DEFAULT = {
  player: {
    name: 'Comandant',
    home: { g: 1, s: 1, p: 1 },
  },

  res:{M:5000,C:2500,D:500,E:0,ECap:0, MCap:10000, CCap:8000, DCap:6000},
  prod:{ IronMine:1, CrystalMine:1, DeutSynth:0, SolarPlant:1, FusionReactor:0, MetalStorage:0, CrystalStorage:0, DeutStorage:0 },
  fac:{ RobotFactory:0, Shipyard:0, ResearchLab:0, MissileSilo:0, ABM:0 },
  resLv:{ Energy:0,Laser:0,Plasma:0,Weapons:0,Defense:0,Armour:0,Combustion:0,Impulse:0,Hyper:0,Espionage:0,Computers:0 },
  ships:{ LightFighter:3, HeavyFighter:0, Battleship:0, Bomber:0, Destroyer:0, Probe:1 },
  def:{ SmallShield:0, LargeShield:0, RocketLauncher:0, LightLaser:0, HeavyLaser:0, PlasmaTurret:0, ABM:0, GaussCannon:0, IPM:0, },

  qProd:[],
  qFac:[],
  qRes:[],
  qYard:[],
  qDef:[],

  fleets:[],
  reports:[],

 
  unreadReports: 0,

  galaxy:{g:1,s:1},
}

export let S = load() || structuredClone(DEFAULT)

S.qProd   = S.qProd   || []
S.qFac    = S.qFac    || []
S.qRes    = S.qRes    || []
S.qYard   = S.qYard   || []
S.qDef    = S.qDef    || []
S.fleets  = S.fleets  || []
S.reports = S.reports || []
S.galaxy  = S.galaxy  || { g:1, s:1 }
S.player  = S.player  || { name:'Comandant', home:{ g:1,s:1,p:1 } }
S.unreadReports = S.unreadReports || 0  // 👈 dacă lipsea din save, îl punem la 0

export function save(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(S))
}

export function load(){
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function resetState(){
  localStorage.removeItem(STORAGE_KEY)
  S = structuredClone(DEFAULT)
  return S
}

export const fmt = (n) => Math.floor(n).toLocaleString('ro-RO')
export const now = () => Date.now()
