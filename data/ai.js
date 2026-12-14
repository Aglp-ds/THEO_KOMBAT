// Initial single difficulty; timings and probabilities are provisional tuning.
export const AI = Object.freeze({
  decisionIntervalScale:Object.freeze({kevin:1,felipe:.9}),
  reaction:.22, jitter:.10, blockChance:.45, jumpChance:.06, superChance:.55,
  approachDistance:155, hesitation:.15, comboChance:.6, counterChance:.6,
  repeatThreshold:3, memory:1.5, alertReaction:.10, alertJitter:.05,
  alertBlockChance:.8, alertCounterChance:.85,
});
