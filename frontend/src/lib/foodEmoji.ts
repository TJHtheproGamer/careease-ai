/** A picture for each ingredient in the recipe book (keys from the Java Pantry). */
const INGREDIENT: Record<string, string> = {
  OATS: '🥣', MILK: '🥛', BANANA: '🍌', RICE: '🍚', BROWN_RICE: '🌾', BREAD: '🍞', LENTILS: '🫘', MUNG_BEAN: '🫘',
  FISH: '🐟', CHICKEN: '🍗', EGG: '🥚', TOFU: '🫛', GINGER: '🫚', SPRING_ONION: '🌱', CUCUMBER: '🥒', BROCCOLI: '🥦',
  CARROT: '🥕', GARLIC: '🧄', POTATO: '🥔', ONION: '🧅', TOMATO: '🍅', SPINACH: '🥬', SWEET_POTATO: '🍠', PANDAN: '🌿',
  PAPAYA: '🍈', YOGURT: '🥄', SOY_SAUCE: '🍶', OIL: '🫒', TURMERIC: '🌼', COCONUT_MILK: '🥥', ANCHOVIES: '🐠',
  PEANUTS: '🥜', MACKEREL: '🐟', CHILLI: '🌶️', LIME: '🍋', KANGKUNG: '🥬', BELACAN: '🦐', TAMARIND: '🫘', OKRA: '🫑',
  BITTER_GOURD: '🥒', PEPPER: '🧂', CUMIN: '🧂', CURRY_LEAF: '🌿', PINEAPPLE: '🍍', JICAMA: '🥔', GUAVA: '🍐',
  BARLEY: '🌾', RICE_NOODLES: '🍜', SAWI: '🥬', ATTA: '🫓', CABBAGE: '🥬', LONG_BEAN: '🫛', CORN: '🌽', TEMPEH: '🫛',
}

export const ingredientEmoji = (key: string) => INGREDIENT[key] ?? '🥄'

/** What a cooking step does, as one picture, read from the step's words in any of the four languages. */
const ACTIONS: [RegExp, string][] = [
  [/steam|kukus|蒸|ஆவி/i, '♨️'],
  [/fry|goreng|tumis|炒|煎|வறு|வதக்/i, '🍳'],
  [/boil|simmer|cook|rebus|reneh|masak|煮|炖|熬|கொதி|வேக/i, '🍲'],
  [/bake|grill|bakar|panggang|烤|சுட/i, '🔥'],
  [/cut|slice|chop|dice|potong|hiris|cincang|切|நறுக்|வெட்ட/i, '🔪'],
  [/wash|rinse|soak|basuh|cuci|rendam|洗|泡|கழுவ|ஊற/i, '💧'],
  [/mix|stir|beat|whisk|mash|blend|gaul|kacau|pukul|lenyek|kisar|搅|拌|打|捣|கலக்|அடி|மசி/i, '🥄'],
  [/pour|add|sprinkle|tuang|masukkan|tambah|tabur|加|倒|撒|淋|ஊற்ற|சேர்|தூவ/i, '🫗'],
  [/serve|enjoy|hidang|上桌|享用|பரிமா/i, '🍽️'],
]

/** The step's first action word wins: "Wash the rice and boil it" shows washing. */
export function stepEmoji(step: string) {
  let best = '👩‍🍳', at = Infinity
  for (const [re, pic] of ACTIONS) {
    const i = step.search(re)
    if (i >= 0 && i < at) { at = i; best = pic }
  }
  return best
}

/** "Simmer for 10 minutes" → 10, in each language the recipe book is written in (only the first time in a step). */
export function minutesIn(step: string): number | null {
  const m = step.match(/(\d{1,3})\s*(?:minutes?|minit|分钟|நிமிட)/i)
  const n = m ? Number(m[1]) : NaN
  return n >= 1 && n <= 180 ? n : null
}

/** Breakfast, lunch, dinner and snack as pictures. */
export const SLOT_EMOJI: Record<string, string> = { BREAKFAST: '🌅', LUNCH: '☀️', DINNER: '🌙', SNACK: '🍪' }
