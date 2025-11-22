// src/core/balance.js
// Aici poți regla dintr-un singur loc toate metricele jocului.

/* ========== ECONOMIE & PRODUCȚIE ========== */
export const ECONOMY_BALANCE = {
  // +5% producție energie / nivel Energy
  ENERGY_TECH_BONUS_PER_LEVEL: 0.05,

  // penalizare dacă nu ai destulă energie (se aplică ca factor 0..1)
  MIN_ENERGY_FACTOR: 0.0, // 0 înseamnă: producție poate ajunge la 0% dacă energia e foarte mică

  // consum suplimentar de deuteriu pentru Reactorul de Fuziune
  FUSION_DEUT_PER_LEVEL: 2, // unități de deut / nivel reactor, ajustat intern în economy
}

/* ========== TIMP CONSTRUCȚII ========== */
export const BUILDING_BALANCE = {
  // cum crește timpul de bază pe nivel (1.25 înseamnă +25% per nivel)
  LEVEL_TIME_GROWTH: 1.25,

  // Uzina de roboți: -10% timp / nivel (se aplică multiplicativ)
  ROBOT_FACTORY_TIME_BONUS_PER_LEVEL: 0.10,

  // Calculatoare: -5% timp / nivel (se aplică multiplicativ)
  COMPUTERS_TIME_BONUS_PER_LEVEL: 0.05,

  // Nr. maxim de clădiri în construcție (prod + fac)
  MAX_BUILDING_QUEUE: 3,
}

/* ========== CERCETARE & BONUSURI ========== */
export const RESEARCH_BALANCE = {
  // bonusuri globale
  WEAPONS_ATK_BONUS_PER_LEVEL: 0.10,  // +10% atac / nivel
  DEFENSE_DMG_REDUCTION_PER_LEVEL: 0.05, // -5% daune primite / nivel
  ARMOUR_HP_BONUS_PER_LEVEL: 0.10,   // +10% HP / nivel

  // bonusuri motoare (se folosesc pentru viteză, iar separat la consum deut)
  COMBUSTION_SPEED_BONUS_PER_LEVEL: 0.10,
  IMPULSE_SPEED_BONUS_PER_LEVEL:    0.10,
  HYPER_SPEED_BONUS_PER_LEVEL:      0.10,
}

/* ========== FLOTĂ & DEUTERIU ========== */
export const FLEET_BALANCE = {
  // reducere consum deut pe nivel mediu de motoare (Combustion/Impulse/Hyper)
  TECH_DEUT_REDUCTION_PER_LEVEL: 0.02, // 2% / nivel mediu

  // factor general de scalare a consumului (poți mări sau micșora toată ecuația)
  GLOBAL_DEUT_MULTIPLIER: 1.0,
}

/* ========== COMBAT ========== */
export const COMBAT_BALANCE = {
  // pierdere procentuală flotă la înfrângere (0.3 = 30%)
  LOSING_FLEET_LOSS_RATIO: 0.30,

  // pierdere procentuală flotă la victorie (0.1 = 10%)
  WINNING_FLEET_LOSS_RATIO: 0.10,

  // HP generic pentru o turelă de apărare când nu avem altceva
  GENERIC_DEF_TURRET_HP: 500,
}
