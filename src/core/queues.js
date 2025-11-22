// src/core/queues.js
import { S, now, save } from './state.js'
import { pushReport } from './reports.js'

export function queueJob(queue, job){
  queue.push(job)
  save()
}

// aplică efectul job-ului asupra stării jocului
export function applyJob(job){
  const inc = job.inc ?? 1

  switch(job.type){
    case 'prod':
      S.prod[job.key] = (S.prod[job.key] || 0) + inc
      break
    case 'fac':
      S.fac[job.key] = (S.fac[job.key] || 0) + inc
      break
    case 'res':
      S.resLv[job.key] = (S.resLv[job.key] || 0) + inc
      break
    case 'ship':
      S.ships[job.key] = (S.ships[job.key] || 0) + inc
      break
    case 'def':
      S.def[job.key] = (S.def[job.key] || 0) + inc
      break
  }

  pushReport(`Finalizat: ${job.label}`)
}

// verifică cozi și finalizează job-uri ajunse la termen
export function processQueues(){
  const n = now()

  const processOneQueue = (queue) => {
    let changed = false
    while(queue[0] && queue[0].finishAt <= n){
      const job = queue.shift()
      applyJob(job)
      changed = true
    }
    return changed
  }

  let changed = false
  changed |= processOneQueue(S.qProd)
  changed |= processOneQueue(S.qFac)
  changed |= processOneQueue(S.qRes)
  changed |= processOneQueue(S.qYard)
  changed |= processOneQueue(S.qDef)

  if(changed) save()
  return changed
}
