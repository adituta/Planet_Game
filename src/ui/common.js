// src/ui/common.js
import { s2hms } from '../core/utils.js'

export function btnPrimary(text, onClick){
  const b = document.createElement('button')
  b.className = 'primary'
  b.textContent = text
  b.onclick = onClick
  return b
}

export function row(label, sub, btn, iconPath = null){
  const div = document.createElement('div');
  div.className = 'item';

  // LEFT SIDE
  const left = document.createElement('div');
  left.style.display = 'flex';
  left.style.alignItems = 'center';
  left.style.gap = '10px';

  // ICON (optional)
  if (iconPath) {
    const img = document.createElement('img');
    img.src = iconPath;
    img.alt = label;
    img.className = 'icon-small';
    left.appendChild(img);
  }

  // TEXT BOX
  const textBox = document.createElement('div');
  textBox.innerHTML = `<div>${label}</div><div class="hint">${sub}</div>`;
  left.appendChild(textBox);

  // RIGHT SIDE (exact ce folosești acum)
  const right = document.createElement('div');
  right.appendChild(btn);

  div.appendChild(left);
  div.appendChild(right);

  return div;
}




export function renderQueue(el, queue){
  if(!el) return
  const q = queue || []
  const nowms = Date.now()

  if(!q.length){
    el.innerHTML = `<div class="hint">coadă goală</div>`
    return
  }

  el.innerHTML = q.map(j => {
    const left = Math.max(0, Math.ceil((j.finishAt - nowms) / 1000))
    return `<div class="item">
      <div>${j.label}</div>
      <div class="badge">${s2hms(left)}</div>
    </div>`
  }).join('')
}
