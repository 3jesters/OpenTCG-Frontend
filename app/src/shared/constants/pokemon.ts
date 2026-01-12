/**
 * OpenTCG Frontend - Pokemon Constants
 * Static list of original 151 Pokemon (Kanto region)
 * Pokemon numbers 1-151 with their names
 */

/**
 * Map of Pokemon number (1-151) to Pokemon name
 * Original 151 Pokemon from the Kanto region
 */
export const POKEMON_NAMES: Record<number, string> = {
  1: 'Bulbasaur',
  2: 'Ivysaur',
  3: 'Venusaur',
  4: 'Charmander',
  5: 'Charmeleon',
  6: 'Charizard',
  7: 'Squirtle',
  8: 'Wartortle',
  9: 'Blastoise',
  10: 'Caterpie',
  11: 'Metapod',
  12: 'Butterfree',
  13: 'Weedle',
  14: 'Kakuna',
  15: 'Beedrill',
  16: 'Pidgey',
  17: 'Pidgeotto',
  18: 'Pidgeot',
  19: 'Rattata',
  20: 'Raticate',
  21: 'Spearow',
  22: 'Fearow',
  23: 'Ekans',
  24: 'Arbok',
  25: 'Pikachu',
  26: 'Raichu',
  27: 'Sandshrew',
  28: 'Sandslash',
  29: 'Nidoran♀',
  30: 'Nidorina',
  31: 'Nidoqueen',
  32: 'Nidoran♂',
  33: 'Nidorino',
  34: 'Nidoking',
  35: 'Clefairy',
  36: 'Clefable',
  37: 'Vulpix',
  38: 'Ninetales',
  39: 'Jigglypuff',
  40: 'Wigglytuff',
  41: 'Zubat',
  42: 'Golbat',
  43: 'Oddish',
  44: 'Gloom',
  45: 'Vileplume',
  46: 'Paras',
  47: 'Parasect',
  48: 'Venonat',
  49: 'Venomoth',
  50: 'Diglett',
  51: 'Dugtrio',
  52: 'Meowth',
  53: 'Persian',
  54: 'Psyduck',
  55: 'Golduck',
  56: 'Mankey',
  57: 'Primeape',
  58: 'Growlithe',
  59: 'Arcanine',
  60: 'Poliwag',
  61: 'Poliwhirl',
  62: 'Poliwrath',
  63: 'Abra',
  64: 'Kadabra',
  65: 'Alakazam',
  66: 'Machop',
  67: 'Machoke',
  68: 'Machamp',
  69: 'Bellsprout',
  70: 'Weepinbell',
  71: 'Victreebel',
  72: 'Tentacool',
  73: 'Tentacruel',
  74: 'Geodude',
  75: 'Graveler',
  76: 'Golem',
  77: 'Ponyta',
  78: 'Rapidash',
  79: 'Slowpoke',
  80: 'Slowbro',
  81: 'Magnemite',
  82: 'Magneton',
  83: "Farfetch'd",
  84: 'Doduo',
  85: 'Dodrio',
  86: 'Seel',
  87: 'Dewgong',
  88: 'Grimer',
  89: 'Muk',
  90: 'Shellder',
  91: 'Cloyster',
  92: 'Gastly',
  93: 'Haunter',
  94: 'Gengar',
  95: 'Onix',
  96: 'Drowzee',
  97: 'Hypno',
  98: 'Krabby',
  99: 'Kingler',
  100: 'Voltorb',
  101: 'Electrode',
  102: 'Exeggcute',
  103: 'Exeggutor',
  104: 'Cubone',
  105: 'Marowak',
  106: 'Hitmonlee',
  107: 'Hitmonchan',
  108: 'Lickitung',
  109: 'Koffing',
  110: 'Weezing',
  111: 'Rhyhorn',
  112: 'Rhydon',
  113: 'Chansey',
  114: 'Tangela',
  115: 'Kangaskhan',
  116: 'Horsea',
  117: 'Seadra',
  118: 'Goldeen',
  119: 'Seaking',
  120: 'Staryu',
  121: 'Starmie',
  122: 'Mr. Mime',
  123: 'Scyther',
  124: 'Jynx',
  125: 'Electabuzz',
  126: 'Magmar',
  127: 'Pinsir',
  128: 'Tauros',
  129: 'Magikarp',
  130: 'Gyarados',
  131: 'Lapras',
  132: 'Ditto',
  133: 'Eevee',
  134: 'Vaporeon',
  135: 'Jolteon',
  136: 'Flareon',
  137: 'Porygon',
  138: 'Omanyte',
  139: 'Omastar',
  140: 'Kabuto',
  141: 'Kabutops',
  142: 'Aerodactyl',
  143: 'Snorlax',
  144: 'Articuno',
  145: 'Zapdos',
  146: 'Moltres',
  147: 'Dratini',
  148: 'Dragonair',
  149: 'Dragonite',
  150: 'Mewtwo',
  151: 'Mew',
} as const;

/**
 * Get Pokemon name by number (1-151)
 * @param number - Pokemon number (1-151)
 * @returns Pokemon name or undefined if number is out of range
 */
export const getPokemonName = (number: number | string): string | undefined => {
  const num = typeof number === 'string' ? parseInt(number, 10) : number;
  if (isNaN(num) || num < 1 || num > 151) {
    return undefined;
  }
  return POKEMON_NAMES[num as keyof typeof POKEMON_NAMES];
};

/**
 * Array of all Pokemon numbers (1-151)
 */
export const POKEMON_NUMBERS: readonly number[] = Array.from({ length: 151 }, (_, i) => i + 1);

/**
 * Evolution stage mapping for Pokemon 1-151
 * Maps Pokemon number to their evolution stage: BASIC, STAGE_1, or STAGE_2
 */
const POKEMON_EVOLUTION_STAGES: Record<number, 'BASIC' | 'STAGE_1' | 'STAGE_2'> = {
  // Basic Pokemon (first forms)
  1: 'BASIC', 4: 'BASIC', 7: 'BASIC', 10: 'BASIC', 13: 'BASIC', 16: 'BASIC', 19: 'BASIC',
  21: 'BASIC', 23: 'BASIC', 25: 'BASIC', 27: 'BASIC', 29: 'BASIC', 32: 'BASIC', 35: 'BASIC',
  37: 'BASIC', 39: 'BASIC', 41: 'BASIC', 43: 'BASIC', 46: 'BASIC', 48: 'BASIC', 50: 'BASIC',
  52: 'BASIC', 54: 'BASIC', 56: 'BASIC', 58: 'BASIC', 60: 'BASIC', 63: 'BASIC', 66: 'BASIC',
  69: 'BASIC', 72: 'BASIC', 74: 'BASIC', 77: 'BASIC', 79: 'BASIC', 81: 'BASIC', 83: 'BASIC',
  84: 'BASIC', 86: 'BASIC', 88: 'BASIC', 90: 'BASIC', 92: 'BASIC', 95: 'BASIC', 96: 'BASIC',
  98: 'BASIC', 100: 'BASIC', 102: 'BASIC', 104: 'BASIC', 106: 'BASIC', 107: 'BASIC', 108: 'BASIC',
  109: 'BASIC', 111: 'BASIC', 113: 'BASIC', 114: 'BASIC', 115: 'BASIC', 116: 'BASIC', 118: 'BASIC',
  120: 'BASIC', 122: 'BASIC', 123: 'BASIC', 124: 'BASIC', 125: 'BASIC', 126: 'BASIC', 127: 'BASIC',
  128: 'BASIC', 129: 'BASIC', 131: 'BASIC', 132: 'BASIC', 133: 'BASIC', 137: 'BASIC', 138: 'BASIC',
  140: 'BASIC', 142: 'BASIC', 143: 'BASIC', 144: 'BASIC', 145: 'BASIC', 146: 'BASIC', 147: 'BASIC',
  150: 'BASIC', 151: 'BASIC',
  
  // Stage 1 Pokemon (first evolutions)
  2: 'STAGE_1', 5: 'STAGE_1', 8: 'STAGE_1', 11: 'STAGE_1', 14: 'STAGE_1', 17: 'STAGE_1', 20: 'STAGE_1',
  22: 'STAGE_1', 24: 'STAGE_1', 26: 'STAGE_1', 28: 'STAGE_1', 30: 'STAGE_1', 33: 'STAGE_1', 36: 'STAGE_1',
  38: 'STAGE_1', 40: 'STAGE_1', 42: 'STAGE_1', 44: 'STAGE_1', 47: 'STAGE_1', 49: 'STAGE_1', 51: 'STAGE_1',
  53: 'STAGE_1', 55: 'STAGE_1', 57: 'STAGE_1', 59: 'STAGE_1', 61: 'STAGE_1', 64: 'STAGE_1', 67: 'STAGE_1',
  70: 'STAGE_1', 73: 'STAGE_1', 75: 'STAGE_1', 78: 'STAGE_1', 80: 'STAGE_1', 82: 'STAGE_1', 85: 'STAGE_1',
  87: 'STAGE_1', 89: 'STAGE_1', 91: 'STAGE_1', 93: 'STAGE_1', 97: 'STAGE_1', 99: 'STAGE_1', 101: 'STAGE_1',
  103: 'STAGE_1', 105: 'STAGE_1', 110: 'STAGE_1', 112: 'STAGE_1', 117: 'STAGE_1', 119: 'STAGE_1', 121: 'STAGE_1',
  148: 'STAGE_1',
  
  // Stage 2 Pokemon (final evolutions)
  3: 'STAGE_2', 6: 'STAGE_2', 9: 'STAGE_2', 12: 'STAGE_2', 15: 'STAGE_2', 18: 'STAGE_2', 31: 'STAGE_2',
  34: 'STAGE_2', 45: 'STAGE_2', 62: 'STAGE_2', 65: 'STAGE_2', 68: 'STAGE_2', 71: 'STAGE_2', 76: 'STAGE_2',
  94: 'STAGE_2', 134: 'STAGE_2', 135: 'STAGE_2', 136: 'STAGE_2', 139: 'STAGE_2', 141: 'STAGE_2', 149: 'STAGE_2',
} as const;

/**
 * Get evolution stage by Pokemon number (1-151)
 * @param number - Pokemon number (1-151)
 * @returns Evolution stage (BASIC, STAGE_1, or STAGE_2) or undefined if number is out of range
 */
export const getPokemonEvolutionStage = (number: number | string): 'BASIC' | 'STAGE_1' | 'STAGE_2' | undefined => {
  const num = typeof number === 'string' ? parseInt(number, 10) : number;
  if (isNaN(num) || num < 1 || num > 151) {
    return undefined;
  }
  return POKEMON_EVOLUTION_STAGES[num as keyof typeof POKEMON_EVOLUTION_STAGES];
};

/**
 * Basic Pokemon types from the original 151 Pokemon (Gen 1)
 * These are the only types that existed in the original game
 */
export const BASIC_POKEMON_TYPES = [
  'GRASS',
  'FIRE',
  'WATER',
  'LIGHTNING',
  'PSYCHIC',
  'FIGHTING',
  'COLORLESS',
] as const;

/**
 * Basic energy types from the original 151 Pokemon (Gen 1)
 * Matches the basic Pokemon types
 */
export const BASIC_ENERGY_TYPES = [
  'GRASS',
  'FIRE',
  'WATER',
  'LIGHTNING',
  'PSYCHIC',
  'FIGHTING',
  'COLORLESS',
] as const;
