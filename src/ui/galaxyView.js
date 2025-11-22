// src/ui/galaxyView.js
import { fetchGalaxy } from '../core/galaxy.js'
import { byId } from '../core/utils.js'
import { btnPrimary, row } from './common.js'
import { pushReport } from '../core/reports.js'
import { setAttackTarget } from './attackView.js'
import { S } from '../core/state.js'

function setFleetTarget(g, s, p){
  const tg = byId('tg')
  const ts = byId('ts')
  const tp = byId('tp')
  if(tg) tg.value = g
  if(ts) ts.value = s
  if(tp) tp.value = p
}

function setTargetBoth(g, s, p){
  setFleetTarget(g, s, p)
  setAttackTarget(g, s, p)
  pushReport(`Țintă selectată: G${g}/S${s}/${p}`)
}

function openTab(id){
  const btn = document.querySelector(`#menu button[data-win-id="${id}"]`)
  if(btn) btn.click()
}

export async function renderGalaxy(){
  const g = parseInt(byId('gal')?.value || '1', 10)
  const s = parseInt(byId('sys')?.value || '1', 10)
  const list = byId('planetList')
  if(!list) return

  list.innerHTML = '<div class="hint">Încărcare...</div>'

  const data = await fetchGalaxy(g, s)
  list.innerHTML = ''

  data.planets.forEach(pl => {
    const isHome =
      S.player &&
      S.player.home &&
      S.player.home.g === pl.g &&
      S.player.home.s === pl.s &&
      S.player.home.p === pl.p

    const selectBtn = btnPrimary(isHome ? 'Planeta ta' : 'Selectează', () => {
      setTargetBoth(pl.g, pl.s, pl.p)
      openTab('fleet')   // mergi la Flotă
    })

    const atkBtn = btnPrimary('Atacă', () => {
      if(isHome) return
      setTargetBoth(pl.g, pl.s, pl.p)
      openTab('attack')  // mergi la Atac
    })
    atkBtn.style.marginLeft = '6px'
    if(isHome) atkBtn.disabled = true

    const subtitle = isHome
      ? `${S.player?.name || 'Tu'} • planetă de bază`
      : `${pl.owner} • putere ${pl.power}`

    const wrapper = row(
      `${pl.p}. ${pl.name}`,
      subtitle,
      document.createElement('span')
    )

    const right = wrapper.lastChild
    right.innerHTML = ''
    right.appendChild(selectBtn)
    if(!isHome){
      right.appendChild(atkBtn)
    }

    list.appendChild(wrapper)
  })
}

export function initGalaxyControls(){
  const prev = byId('galPrev')
  const next = byId('galNext')
  const btnSearch = byId('btnSearch')

  if(prev){
    prev.onclick = () => {
      const sys = byId('sys')
      if(!sys) return
      sys.value = Math.max(1, (+sys.value || 1) - 1)
      renderGalaxy()
    }
  }

  if(next){
    next.onclick = () => {
      const sys = byId('sys')
      if(!sys) return
      sys.value = (+sys.value || 1) + 1
      renderGalaxy()
    }
  }

  if(btnSearch){
    btnSearch.onclick = () => {
      const q = byId('searchPlayer')?.value.trim()
      if(!q){
        pushReport('Introdu un nume.')
        return
      }
      pushReport(`(Mock) Rezultate pentru "${q}": NPC-α @ G1/S3/7, NPC-β @ G2/S5/2`)
    }
  }
}
