/**
 * AI Nutrition Pipeline — Keyword Heuristic Approach
 *
 * Pipeline: dish name → ingredient detection → macro scoring → calorie estimate → health score
 *
 * Design decision: A well-documented heuristic is preferable to a black-box API call
 * because it is explainable, deterministic, and requires no external dependency.
 * Accuracy is intentionally approximate — the goal is nutritional signal, not precision.
 */

const ingredientMap = {
  // Proteins
  paneer:    { protein: 'high',   fat: 'medium', carbs: 'low',    baseCal: 265 },
  chicken:   { protein: 'high',   fat: 'medium', carbs: 'none',   baseCal: 239 },
  mutton:    { protein: 'high',   fat: 'high',   carbs: 'none',   baseCal: 294 },
  egg:       { protein: 'high',   fat: 'medium', carbs: 'low',    baseCal: 155 },
  dal:       { protein: 'medium', fat: 'low',    carbs: 'medium', baseCal: 116 },
  rajma:     { protein: 'medium', fat: 'low',    carbs: 'high',   baseCal: 127 },
  chana:     { protein: 'medium', fat: 'low',    carbs: 'medium', baseCal: 164 },
  tofu:      { protein: 'medium', fat: 'medium', carbs: 'low',    baseCal: 144 },
  fish:      { protein: 'high',   fat: 'low',    carbs: 'none',   baseCal: 206 },

  // Carbs / Base
  rice:      { protein: 'low',    fat: 'low',    carbs: 'high',   baseCal: 130 },
  roti:      { protein: 'low',    fat: 'low',    carbs: 'high',   baseCal: 120 },
  paratha:   { protein: 'low',    fat: 'medium', carbs: 'high',   baseCal: 200 },
  naan:      { protein: 'low',    fat: 'medium', carbs: 'high',   baseCal: 262 },
  pasta:     { protein: 'low',    fat: 'low',    carbs: 'high',   baseCal: 158 },
  bread:     { protein: 'low',    fat: 'low',    carbs: 'high',   baseCal: 265 },
  poha:      { protein: 'low',    fat: 'low',    carbs: 'high',   baseCal: 110 },
  upma:      { protein: 'low',    fat: 'medium', carbs: 'high',   baseCal: 130 },
  idli:      { protein: 'low',    fat: 'low',    carbs: 'medium', baseCal: 58  },
  dosa:      { protein: 'low',    fat: 'medium', carbs: 'high',   baseCal: 168 },
  biryani:   { protein: 'medium', fat: 'medium', carbs: 'high',   baseCal: 290 },
  pulao:     { protein: 'low',    fat: 'medium', carbs: 'high',   baseCal: 190 },

  // Vegetables
  aloo:      { protein: 'low',    fat: 'low',    carbs: 'medium', baseCal: 77  },
  gobi:      { protein: 'low',    fat: 'low',    carbs: 'low',    baseCal: 25  },
  palak:     { protein: 'low',    fat: 'low',    carbs: 'low',    baseCal: 23  },
  matar:     { protein: 'medium', fat: 'low',    carbs: 'medium', baseCal: 81  },
  bhindi:    { protein: 'low',    fat: 'low',    carbs: 'low',    baseCal: 33  },
  baingan:   { protein: 'low',    fat: 'low',    carbs: 'low',    baseCal: 25  },
  mixed:     { protein: 'low',    fat: 'low',    carbs: 'low',    baseCal: 40  },

  // Cooking method modifiers (applied after base)
  fried:     { fatMod: +0.5,  calMod: +120, healthPenalty: 2.0 },
  deep:      { fatMod: +0.8,  calMod: +160, healthPenalty: 2.5 },
  grilled:   { fatMod: -0.2,  calMod: -30,  healthPenalty: -0.5 },
  baked:     { fatMod: -0.1,  calMod: -20,  healthPenalty: -0.3 },
  steamed:   { fatMod: -0.3,  calMod: -40,  healthPenalty: -1.0 },
  boiled:    { fatMod: -0.2,  calMod: -20,  healthPenalty: -0.5 },
  tadka:     { fatMod: +0.1,  calMod: +30,  healthPenalty: 0.2  },
  masala:    { fatMod: +0.15, calMod: +40,  healthPenalty: 0.3  },
  creamy:    { fatMod: +0.4,  calMod: +90,  healthPenalty: 1.2  },
  butter:    { fatMod: +0.5,  calMod: +100, healthPenalty: 1.5  },
  makhani:   { fatMod: +0.4,  calMod: +90,  healthPenalty: 1.2  },
}

const macroScore = { none: 0, low: 1, medium: 2, high: 3 }

function baseHealthScore(protein, fat, carbs) {
  // Reward protein, penalise fat, neutral on carbs
  return 5 + (macroScore[protein] * 1.2) - (macroScore[fat] * 0.8) - (macroScore[carbs] * 0.2)
}

export function analyseNutrition(dishName) {
  const lower = dishName.toLowerCase()
  const words = lower.split(/[\s,+&/-]+/)

  let totalCal = 200   // base serving calories
  let health = 5.5     // start at neutral
  let detected = []
  let fatLevel = 'low'
  let proteinLevel = 'low'
  let tags = []

  // Detect ingredients
  for (const [key, val] of Object.entries(ingredientMap)) {
    if (val.baseCal === undefined) continue   // skip modifiers
    if (words.some(w => w.includes(key))) {
      totalCal += val.baseCal * 0.4           // ~40% contribution per ingredient
      const score = baseHealthScore(val.protein, val.fat, val.carbs)
      health = (health + score) / 2
      detected.push(key)
      if (macroScore[val.protein] >= 2) proteinLevel = 'high'
      if (macroScore[val.fat] >= 2) fatLevel = 'high'
    }
  }

  // Apply cooking method modifiers
  for (const [key, mod] of Object.entries(ingredientMap)) {
    if (mod.calMod === undefined) continue    // skip ingredients
    if (words.some(w => w.includes(key))) {
      totalCal += mod.calMod
      health -= mod.healthPenalty
      detected.push(key)
    }
  }

  // Clamp values
  totalCal = Math.max(80, Math.min(900, Math.round(totalCal)))
  health   = Math.max(1, Math.min(10, parseFloat(health.toFixed(1))))

  // Auto-tags
  if (proteinLevel === 'high') tags.push('High Protein')
  if (totalCal < 200)          tags.push('Low Calorie')
  if (!lower.includes('chicken') && !lower.includes('mutton') &&
      !lower.includes('fish') && !lower.includes('egg'))
    tags.push('Veg')
  if (health >= 7)             tags.push('Healthy')
  if (lower.includes('keto') || (fatLevel === 'high' && proteinLevel === 'high'))
    tags.push('Keto')

  return {
    calories: totalCal,
    healthScore: health,
    tags: [...new Set(tags)],
    detected: [...new Set(detected)],
    explanation: detected.length > 0
      ? `Detected: ${detected.slice(0, 4).join(', ')} → protein:${proteinLevel}, fat:${fatLevel}`
      : 'No specific ingredients detected — using baseline estimate'
  }
}
