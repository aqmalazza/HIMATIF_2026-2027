import { HOLD, PACE } from './config'

/** Bagian jarak ke tujuan yang ditempuh dalam `seconds`, sama halusnya di laju frame berapa pun. */
export const approach = (seconds: number, pace: number) => 1 - Math.exp(-seconds * pace)

/**
 * Selangkah mendekati tujuan. Sisa jarak yang sudah tidak terlihat dihabiskan, supaya yang hanya
 * digambar selama logo terbongkar ikut berhenti.
 */
export function follow(value: number, goal: number, share: number) {
  const next = value + (goal - value) * share
  return Math.abs(goal - next) < 0.0005 ? goal : next
}

/** Tahan klik: tenaga terkumpul, meledak saat penuh, lalu pulih setelah dilepas. */
export function createHold() {
  let pressed = false
  const state = {
    blasting: false,
    charge: 0,
    blast: 0,
    /** Detik sejak meledak, untuk gerak melayang yang terus berjalan selama ditahan. */
    drift: 0,
  }
  /** Tenaga yang terkumpul. `state.charge` meredup setelah meledak, yang ini tidak. */
  let energy = 0

  return {
    press: () => (pressed = true),
    release() {
      pressed = false
      energy = 0
      state.blasting = false
    },
    step(seconds: number) {
      if (pressed) energy = Math.min(1, energy + seconds / HOLD.charge)
      if (energy === 1) state.blasting = true
      if (pressed && !state.blasting) state.charge = energy
      else state.charge = follow(state.charge, 0, approach(seconds, PACE.release))
      const [goal, pace] = state.blasting
        ? ([1, PACE.blast] as const)
        : ([0, PACE.release] as const)
      state.blast = follow(state.blast, goal, approach(seconds, pace))
      if (state.blasting) state.drift += seconds
      else state.drift = follow(state.drift, 0, approach(seconds, PACE.release))
      return state
    },
  }
}
