export type GameStatus = 'playing' | 'won' | 'fallen' | 'frozen' | 'avalanche' | 'route'
export type ClimbingHand = 'left' | 'right'
export type Weather = 'clear' | 'snow' | 'blizzard' | 'windy'
export type FoodType = 'protein' | 'meal'
export type DrinkType = 'tea' | 'hotChocolate'
export type Route = 1 | 2 | 3 | 4

export type GameState = {
  progress: number
  altitude: number
  energy: number
  energyRecoveryTimer: number
  warmth: number
  weather: Weather
  weatherTimer: number
  timeOfDay: number
  sickness: number
  foodInventory: Record<FoodType, number>
  drinkInventory: Record<DrinkType, number>
  foodCount: number
  drinkCount: number
  tents: number[]
  collectedFood: boolean[]
  collectedDrink: boolean[]
  achievements: Record<string, boolean>
  status: GameStatus
  resting: boolean
  stepTimer: number
  stepCooldown: number
  avalancheTimer: number
  avalancheTimeLeft: number
  avalancheRoute: Route
  rockfallTimer: number
  rockfallTimeLeft: number
  rockfallActive: boolean
  rockfallRoute: Route
  dodging: boolean
  nextHand: ClimbingHand
  lastHand: ClimbingHand | null
  selectedRoute: Route | null
  safeRoutes: Route[]
  stepMotion: number
  climbMotion: number
  stepDirection: -1 | 0 | 1
}

export const camps = [0, 0.28, 0.62, 1]
export const foodPickups = [
  { progress: 0.16, type: 'protein' as const, restore: 25, weight: 1.2, label: 'батончик' },
  { progress: 0.44, type: 'meal' as const, restore: 40, weight: 2.2, label: 'горячее' },
  { progress: 0.78, type: 'protein' as const, restore: 25, weight: 1.2, label: 'энергия' },
]
export const drinkPickups = [
  { progress: 0.24, type: 'tea' as const, restore: 25, weight: 0.8, label: 'чай' },
  { progress: 0.53, type: 'hotChocolate' as const, restore: 35, weight: 1.0, label: 'кофе' },
  { progress: 0.88, type: 'tea' as const, restore: 25, weight: 0.8, label: 'чай' },
]

const chooseWeather = (progress: number): Weather => {
  if (progress > 0.65) {
    const roll = Math.random()
    if (roll < 0.15) return 'clear'
    if (roll < 0.35) return 'windy'
    if (roll < 0.7) return 'snow'
    return 'blizzard'
  }
  if (progress > 0.4) {
    const roll = Math.random()
    if (roll < 0.25) return 'clear'
    if (roll < 0.55) return 'windy'
    if (roll < 0.82) return 'snow'
    return 'blizzard'
  }
  const roll = Math.random()
  if (roll < 0.35) return 'clear'
  if (roll < 0.7) return 'windy'
  return roll < 0.9 ? 'snow' : 'blizzard'
}

const randomRoute = (): Route => (Math.floor(Math.random() * 4) + 1) as Route

const chooseSafeRoutes = (): Route[] => {
  const routes: Route[] = [1, 2, 3, 4]
  for (let index = routes.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    ;[routes[index], routes[swap]] = [routes[swap], routes[index]]
  }
  return routes.slice(0, 2)
}

export function createGame(): GameState {
  return {
    progress: 0,
    altitude: 2800,
    energy: 100,
    energyRecoveryTimer: 0,
    warmth: 100,
    weather: 'clear',
    weatherTimer: 0,
    timeOfDay: 9,
    sickness: 0,
    foodInventory: { protein: 0, meal: 0 },
    drinkInventory: { tea: 0, hotChocolate: 0 },
    foodCount: 0,
    drinkCount: 0,
    tents: [],
    collectedFood: foodPickups.map(() => false),
    collectedDrink: drinkPickups.map(() => false),
    achievements: {
      firstTent: false,
      highCamp: false,
      avalancheDodged: false,
      survivedStorm: false,
    },
    status: 'playing',
    resting: false,
    stepTimer: 0,
    stepCooldown: 0,
    avalancheTimer: 0,
    avalancheTimeLeft: 0,
    avalancheRoute: randomRoute(),
    rockfallTimer: 0,
    rockfallTimeLeft: 0,
    rockfallActive: false,
    rockfallRoute: randomRoute(),
    dodging: false,
    nextHand: 'left',
    lastHand: null,
    selectedRoute: null,
    safeRoutes: chooseSafeRoutes(),
    stepMotion: 0,
    climbMotion: 0,
    stepDirection: 0,
  }
}

const climbingZones = [[0.12, 0.22], [0.35, 0.45], [0.58, 0.68], [0.78, 0.88]]
export const isClimbingAt = (progress: number) => climbingZones.some(([start, end]) => progress >= start && progress < end)

export function updateGame(state: GameState, keys: Set<string>, delta: number): GameState {
  if (state.status !== 'playing') return state
  const restPoints = [...camps, ...state.tents]
  const nearCamp = restPoints.some((camp) => Math.abs(camp - state.progress) < 0.045)
  const resting = keys.has(' ') && nearCamp
  const dodging = keys.has('w') || keys.has('arrowup')
  const dangerZone = state.progress > camps[1]
  const coldWeatherMod = state.weather === 'clear' ? 1 : state.weather === 'windy' ? 1.2 : state.weather === 'snow' ? 1.45 : 1.85
  const ambientEnergyDrain = state.weather === 'blizzard' ? 0.28 : state.weather === 'snow' ? 0.18 : state.weather === 'windy' ? 0.1 : 0
  const coldRate = (0.75 + state.progress * 1.7) * (dangerZone ? 2 : 1) * coldWeatherMod
  let energy = resting
    ? Math.min(100, state.energy + 12 * delta)
    : Math.max(0, state.energy - ambientEnergyDrain * delta)
  const isOutOfEnergy = energy <= 0
  const recoveryTimer = resting || !isOutOfEnergy ? 0 : state.energyRecoveryTimer + delta
  const recoveredEnergy = recoveryTimer >= 3 ? 1 : 0
  const energyWithRecovery = Math.min(100, energy + recoveredEnergy)
  const nextRecoveryTimer = recoveredEnergy > 0 ? 0 : recoveryTimer
  const warmth = resting
    ? Math.min(100, state.warmth + 9 * delta)
    : Math.max(0, state.warmth - coldRate * delta)
  const altitudeSicknessRate = Math.max(0, state.altitude - 4200) / 900
  const sickness = resting
    ? Math.max(0, state.sickness - 12 * delta)
    : Math.min(100, state.sickness + (0.6 + altitudeSicknessRate) * delta)

  const collectedFood = [...state.collectedFood]
  const collectedDrink = [...state.collectedDrink]
  const foodInventory = { ...state.foodInventory }
  const drinkInventory = { ...state.drinkInventory }
  let foodCount = state.foodCount
  let drinkCount = state.drinkCount

  foodPickups.forEach((pickup, index) => {
    if (!collectedFood[index] && Math.abs(pickup.progress - state.progress) < 0.02) {
      collectedFood[index] = true
      foodCount += 1
      foodInventory[pickup.type] += 1
    }
  })

  drinkPickups.forEach((pickup, index) => {
    if (!collectedDrink[index] && Math.abs(pickup.progress - state.progress) < 0.02) {
      collectedDrink[index] = true
      drinkCount += 1
      drinkInventory[pickup.type] += 1
    }
  })

  let weatherTimer = state.weatherTimer + delta
  let weather = state.weather
  const newWeather = weatherTimer >= 18 ? chooseWeather(state.progress) : state.weather
  const weatherChanged = newWeather !== state.weather
  if (weatherChanged) {
    weather = newWeather
    weatherTimer = 0
  }

  let avalancheTimer = state.avalancheTimer + delta
  let avalancheTimeLeft = Math.max(0, state.avalancheTimeLeft - delta)
  let avalancheRoute = state.avalancheRoute
  if (state.avalancheTimeLeft > 0 && avalancheTimeLeft === 0) avalancheRoute = randomRoute()
  if (avalancheTimer >= 18) {
    avalancheTimer = 0
    avalancheTimeLeft = 2.2
  }

  let rockfallTimer = state.rockfallTimer + delta
  let rockfallTimeLeft = Math.max(0, state.rockfallTimeLeft - delta)
  let rockfallRoute = state.rockfallRoute
  if (state.rockfallTimeLeft > 0 && rockfallTimeLeft === 0) rockfallRoute = randomRoute()
  if (rockfallTimer >= 16 && state.progress > 0.5) {
    rockfallTimer = 0
    rockfallTimeLeft = 1.8
    rockfallRoute = randomRoute()
  }

  const rockfallActive = rockfallTimeLeft > 0
  const stepTimer = nearCamp || resting || dodging ? 0 : state.stepTimer + delta
  const stepMotion = Math.max(0, state.stepMotion - delta)
  const climbMotion = Math.max(0, state.climbMotion - delta)
  const playerOnFork = state.progress >= 0.34 && state.progress <= 0.64 && state.selectedRoute !== null
  const avalancheOnPlayerRoute = !playerOnFork || state.selectedRoute === avalancheRoute
  const rockfallOnPlayerRoute = !playerOnFork || state.selectedRoute === rockfallRoute
  const hitByAvalanche = avalancheTimeLeft > 0 && avalancheOnPlayerRoute && Math.abs(avalancheTimeLeft / 2.2 - state.progress) < 0.055 && !nearCamp && !dodging
  const hitByRockfall = rockfallActive && rockfallOnPlayerRoute && state.progress >= 0.56 && state.progress <= 0.72 && !nearCamp && !dodging
  const status: GameStatus = hitByAvalanche
    ? 'avalanche'
    : hitByRockfall
    ? 'fallen'
    : warmth <= 0
    ? 'frozen'
    : stepTimer > 3.5
    ? 'fallen'
    : 'playing'

  const timeOfDay = (state.timeOfDay + delta * 0.25) % 24
  const stepCooldown = Math.max(0, state.stepCooldown - delta)
  const achievements = {
    ...state.achievements,
    firstTent: state.achievements.firstTent || state.tents.length > 0,
    highCamp: state.achievements.highCamp || state.altitude >= 5000,
    avalancheDodged:
      state.achievements.avalancheDodged || (avalancheTimeLeft > 0 && dodging && !hitByAvalanche),
    survivedStorm:
      state.achievements.survivedStorm || (state.weather === 'blizzard' && weather === 'clear' && state.warmth > 20),
  }

  return {
    ...state,
    energy: energyWithRecovery,
    energyRecoveryTimer: nextRecoveryTimer,
    warmth,
    weather,
    weatherTimer,
    timeOfDay,
    sickness,
    foodInventory,
    drinkInventory,
    foodCount,
    drinkCount,
    collectedFood,
    collectedDrink,
    achievements,
    status,
    resting,
    stepTimer,
    stepCooldown,
    avalancheTimer,
    avalancheTimeLeft,
    avalancheRoute,
    rockfallTimer,
    rockfallTimeLeft,
    rockfallActive,
    rockfallRoute,
    dodging,
    stepMotion,
    climbMotion,
    stepDirection: stepMotion > 0 ? state.stepDirection : 0,
  }
}

export function placeTent(state: GameState): GameState {
  if (state.status !== 'playing' || state.tents.length >= 2) return state
  const existing = state.tents.some((tent) => Math.abs(tent - state.progress) < 0.02)
  if (existing) return state
  return { ...state, tents: [...state.tents, state.progress] }
}

export function eatFood(state: GameState): GameState {
  if (state.status !== 'playing' || state.foodCount <= 0 || state.energy >= 100) return state
  const foodType: FoodType | null = state.foodInventory.meal > 0 ? 'meal' : state.foodInventory.protein > 0 ? 'protein' : null
  if (!foodType) return state
  const restore = foodType === 'meal' ? 40 : 25
  return {
    ...state,
    energy: Math.min(100, state.energy + restore),
    foodCount: state.foodCount - 1,
    foodInventory: { ...state.foodInventory, [foodType]: state.foodInventory[foodType] - 1 },
  }
}

export function drink(state: GameState): GameState {
  if (state.status !== 'playing' || state.drinkCount <= 0 || state.warmth >= 100) return state
  const drinkType: DrinkType | null = state.drinkInventory.hotChocolate > 0 ? 'hotChocolate' : state.drinkInventory.tea > 0 ? 'tea' : null
  if (!drinkType) return state
  const restore = drinkType === 'hotChocolate' ? 35 : 25
  return {
    ...state,
    warmth: Math.min(100, state.warmth + restore),
    drinkCount: state.drinkCount - 1,
    drinkInventory: { ...state.drinkInventory, [drinkType]: state.drinkInventory[drinkType] - 1 },
  }
}

export function recoverAtCamp(state: GameState, overnight: boolean): GameState {
  if (state.status !== 'playing') return state
  return {
    ...state,
    energy: overnight ? 100 : Math.min(100, state.energy + 40),
    warmth: overnight ? 100 : Math.min(100, state.warmth + 35),
    sickness: Math.max(0, state.sickness - (overnight ? 35 : 20)),
    timeOfDay: overnight ? 7 : (state.timeOfDay + 2) % 24,
    stepTimer: 0,
  }
}

export function takeStep(state: GameState, direction: 1 | -1): GameState {
  if (state.status !== 'playing' || state.resting || state.stepCooldown > 0 || state.energy <= 0) return state
  if (direction > 0 && state.progress >= 0.34 && state.progress < 0.38 && state.selectedRoute === null) return state
  if (direction > 0 && isClimbingAt(state.progress)) return state
  const stepSize = 0.004
  const progress = Math.max(0, Math.min(1, state.progress + direction * stepSize))
  const dangerMultiplier = state.progress > camps[1] ? 1.5 : 1
  const weatherPenalty = state.weather === 'blizzard' ? 1.3 : state.weather === 'snow' ? 1.15 : state.weather === 'windy' ? 1.08 : 1
  const energyCost = direction > 0 ? 0.8 * dangerMultiplier * weatherPenalty : 0.2
  return {
    ...state,
    progress,
    altitude: 2800 + progress * 2564,
    energy: Math.max(0, state.energy - energyCost),
    stepTimer: 0,
    stepCooldown: 0.14,
    stepMotion: 0.75,
    stepDirection: direction,
    status: state.selectedRoute !== null && !state.safeRoutes.includes(state.selectedRoute) && progress >= 0.64 ? 'route' : progress >= 1 ? 'won' : 'playing',
  }
}

export function chooseRoute(state: GameState, route: Route): GameState {
  if (state.status !== 'playing' || state.progress < 0.32 || state.progress > 0.4) return state
  return { ...state, selectedRoute: route, stepTimer: 0 }
}

export function climbWithHand(state: GameState, hand: ClimbingHand): GameState {
  if (state.status !== 'playing' || state.stepCooldown > 0 || !isClimbingAt(state.progress) || state.energy <= 0) return state
  if (hand !== state.nextHand) return state
  const progress = Math.min(1, state.progress + 0.01)
  return {
    ...state,
    progress,
    altitude: 2800 + progress * 2564,
    energy: Math.max(0, state.energy - (state.progress > camps[1] ? 1.75 : 1.0)),
    stepTimer: 0,
    stepCooldown: 0.22,
    stepMotion: 0,
    climbMotion: 0.8,
    nextHand: hand === 'left' ? 'right' : 'left',
    lastHand: hand,
  }
}
