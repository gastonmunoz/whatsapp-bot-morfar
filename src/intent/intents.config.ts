export const INTENTS = [
  'analyze_fridge',
  'recipe_detail',
  'add_constraint',
  'shopping_top_up',
  'cooking_question',
  'greeting',
  'other',
] as const;

export type Intent = (typeof INTENTS)[number];

export const INTENT_DESCRIPTIONS: Record<Intent, string> = {
  analyze_fridge: 'Usuario manda imagen de heladera/alacena/ingredientes para que el bot proponga recetas.',
  recipe_detail: 'Usuario pide el paso a paso de una receta propuesta (responde 1, 2, 3 o "dame la receta de X").',
  add_constraint: 'Usuario agrega restriccion: vegetariano, sin TACC, sin lactosa, low carb, vegano, cantidad de personas, tiempo disponible.',
  shopping_top_up: 'Usuario pide que falta comprar para rendir mas o para una receta especifica (lista corta y barata).',
  cooking_question: 'Pregunta libre sobre cocina cotidiana (sustituciones, conservacion, tiempos, tecnicas).',
  greeting: 'Saludo o primera interaccion.',
  other: 'Fuera de scope: nutricion clinica, dietas medicas, restaurantes, delivery.',
};
