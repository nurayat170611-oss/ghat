import { camps, drinkPickups, foodPickups, isClimbingAt, type GameState, type Route } from './gameState'
import { drawClimber } from './drawClimber'
import { drawIceClimb } from './drawIceClimb'
import { drawMountain } from './drawMountain'
import { drawTent } from './drawTent'
import { drawAvalanche } from './drawAvalanche'
import { drawSceneEffects } from './drawSceneEffects'

const pathX = (progress: number) =>
  Math.sin(progress * Math.PI * 4) * 0.18 * (1 - progress * 0.6)
  + Math.sin(progress * Math.PI * 1.4) * 0.07
  + (progress - 0.5) * 0.05

const routeOffset = (progress: number, route: Route) =>
  ({ 1: -.42, 2: -.14, 3: .14, 4: .42 })[route] * (1 - progress * 0.35)

const screenPoint = (relative: number, worldX: number, width: number, height: number, cameraOffset = 0) => {
  const depth = 1 - relative
  const y = height * 0.34 + Math.pow(relative, 0.42) * (height * 0.5)
  const x = width / 2 + (worldX + cameraOffset) * width * 0.32 * (0.75 + depth * 0.25)
  return { x, y, depth }
}

const worldX = (progress: number, route?: Route) => {
  const base = pathX(progress)
  return route ? base + routeOffset(progress, route) : base
}

export function drawGame(canvas: HTMLCanvasElement, game: GameState) {
  const context = canvas.getContext('2d')
  if (!context) return
  const { width, height } = canvas

  if (isClimbingAt(game.progress)) {
    drawIceClimb(context, width, height, game)
    drawSceneEffects(context, width, height, game)
    return
  }

  const horizon = height * 0.34
  drawMountain(context, width, height, game)

  context.fillStyle = 'rgba(206, 221, 233, 0.82)'
  context.beginPath()
  context.moveTo(0, height * 0.68)
  context.bezierCurveTo(width * 0.18, height * 0.56, width * 0.28, height * 0.72, width * 0.42, height * 0.6)
  context.lineTo(width * 0.55, height * 0.66)
  context.bezierCurveTo(width * 0.62, height * 0.62, width * 0.72, height * 0.7, width * 0.82, height * 0.58)
  context.lineTo(width, height * 0.62)
  context.lineTo(width, height)
  context.lineTo(0, height)
  context.closePath()
  context.fill()

  const cameraOffset = game.stepDirection * Math.min(game.stepMotion / 0.75, 1) * 0.035
  const roadSamples = Array.from({ length: 44 }, (_, index) => {
    const relative = index / 43
    const progress = Math.min(1, game.progress + relative * (1 - game.progress))
    const point = screenPoint(relative, worldX(progress), width, height, cameraOffset)
    const half = width * (0.12 + (1 - relative) * 0.24)
    return {
      x: point.x,
      y: point.y,
      left: point.x - half,
      right: point.x + half,
      alpha: 0.18 + 0.72 * (1 - relative),
    }
  })

  context.fillStyle = '#f7f9fb'
  context.beginPath()
  roadSamples.forEach((sample, index) => {
    if (index === 0) context.moveTo(sample.left, sample.y)
    else context.lineTo(sample.left, sample.y)
  })
  for (let index = roadSamples.length - 1; index >= 0; index -= 1) {
    const sample = roadSamples[index]
    context.lineTo(sample.right, sample.y)
  }
  context.closePath()
  context.fill()

  const rimLight = context.createLinearGradient(0, horizon, 0, height)
  rimLight.addColorStop(0, 'rgba(255,255,255,0)')
  rimLight.addColorStop(1, 'rgba(255,255,255,0.5)')
  context.fillStyle = rimLight
  context.fill()

  context.lineWidth = 2
  context.strokeStyle = 'rgba(77, 99, 118, 0.22)'
  context.setLineDash([16, 14])
  roadSamples.forEach((sample, index) => {
    if (index === 0) return
    context.beginPath()
    context.moveTo(roadSamples[index - 1].x, roadSamples[index - 1].y)
    context.lineTo(sample.x, sample.y)
    context.stroke()
  })
  context.setLineDash([])

  context.fillStyle = 'rgba(78, 101, 113, .22)'
  for (let step = 0; step < 8; step += 1) {
    const relative = step / 9
    const sample = roadSamples[Math.min(roadSamples.length - 1, Math.round(relative * 24))]
    const offset = step % 2 ? 12 : -12
    context.beginPath()
    context.ellipse(sample.x + offset, sample.y, 10 - relative * 5, 4 - relative * 2, -.2, 0, Math.PI * 2)
    context.fill()
  }

  const edgePoints = roadSamples.map((sample) => ({ x: sample.left, y: sample.y }))
  const edgePointsRight = roadSamples.map((sample) => ({ x: sample.right, y: sample.y }))
  context.strokeStyle = 'rgba(124, 141, 156, 0.3)'
  context.lineWidth = 4
  context.beginPath()
  edgePoints.forEach((point, index) => {
    if (index === 0) context.moveTo(point.x, point.y)
    else context.lineTo(point.x, point.y)
  })
  context.stroke()
  context.beginPath()
  edgePointsRight.forEach((point, index) => {
    if (index === 0) context.moveTo(point.x, point.y)
    else context.lineTo(point.x, point.y)
  })
  context.stroke()

  const forkZoneStart = Math.max(game.progress, 0.34)
  const forkZoneEnd = game.progress < 0.64 ? 0.64 : game.progress
  if (forkZoneStart < forkZoneEnd) {
    ;([1, 2, 3, 4] as const).forEach((route) => {
      const routeLine = Array.from({ length: 18 }, (_, index) => {
        const progress = forkZoneStart + (index / 17) * (forkZoneEnd - forkZoneStart)
        return screenPoint(
          (progress - game.progress) / Math.max(1 - game.progress, 1e-4),
          worldX(progress, route),
          width,
          height,
        )
      })
      context.strokeStyle = game.selectedRoute === route ? '#d6a35a' : '#6d7d87'
      context.lineWidth = game.selectedRoute === route ? 8 : 4
      context.setLineDash(game.selectedRoute === route ? [] : [10, 12])
      context.beginPath()
      routeLine.forEach((point, index) => {
        if (index === 0) context.moveTo(point.x, point.y)
        else context.lineTo(point.x, point.y)
      })
      context.stroke()
    })
    context.setLineDash([])
  }

  if (game.rockfallActive) {
    const hazardProgress = 0.35
    const progress = Math.min(1, game.progress + hazardProgress * (1 - game.progress))
    const { x, y } = screenPoint(hazardProgress, worldX(progress, game.rockfallRoute), width, height)
    context.fillStyle = 'rgba(92, 74, 58, 0.72)'
    for (let i = 0; i < 5; i += 1) {
      context.beginPath()
      context.arc(x + (i - 2) * 14, y - i * 18, 7 + (i % 3) * 2, 0, Math.PI * 2)
      context.fill()
    }
  }

  const visibleTents = [
    ...camps.slice(0, -1).map((progress, index) => ({ progress, label: `ЛАГЕРЬ ${index + 1}`, playerTent: false })),
    ...game.tents.map((progress, index) => ({ progress, label: `ТВОЯ ПАЛАТКА ${index + 1}`, playerTent: true })),
  ]
  visibleTents.forEach((tent) => {
    if (tent.progress < game.progress - .025) return
    const closeToPlayer = Math.abs(tent.progress - game.progress) < .025
    const relative = closeToPlayer ? 0 : (tent.progress - game.progress) / Math.max(1 - game.progress, .001)
    const point = closeToPlayer
      ? { x: width * .5 - 105, y: height * .73, depth: 1 }
      : screenPoint(relative, worldX(tent.progress), width, height)
    drawTent(context, {
      x: point.x,
      y: point.y,
      scale: closeToPlayer ? 1.25 : .45 + point.depth * .65,
      label: tent.label,
      playerTent: tent.playerTent,
    })
  })

  ;([...foodPickups.values()] as typeof foodPickups).forEach((pickup, index) => {
    if (game.collectedFood[index] || pickup.progress <= game.progress) return
    const relative = (pickup.progress - game.progress) / (1 - game.progress)
    const point = screenPoint(relative, worldX(pickup.progress), width, height)
    const size = 14 * (1 - relative * 0.46)
    context.fillStyle = pickup.type === 'meal' ? '#b85b2a' : '#e36b2d'
    context.beginPath()
    context.arc(point.x, point.y - 20, size * 0.75, 0, Math.PI * 2)
    context.fill()
    context.fillStyle = '#fff'
    context.fillRect(point.x - size * 0.2, point.y - 24, size * 0.4, size * 0.18)
  })

  ;([...drinkPickups.values()] as typeof drinkPickups).forEach((pickup, index) => {
    if (game.collectedDrink[index] || pickup.progress <= game.progress) return
    const relative = (pickup.progress - game.progress) / (1 - game.progress)
    const point = screenPoint(relative, worldX(pickup.progress), width, height)
    const size = 12 * (1 - relative * 0.42)
    context.fillStyle = pickup.type === 'hotChocolate' ? '#8a482c' : '#5fa2ff'
    context.beginPath()
    context.arc(point.x, point.y - 16, size * 0.6, 0, Math.PI * 2)
    context.fill()
    context.fillStyle = '#fff'
    context.fillRect(point.x - size * 0.12, point.y - 26, size * 0.24, size * 0.28)
  })

  context.fillStyle = 'rgba(255,255,255,0.78)'
  context.font = '700 20px Inter, sans-serif'
  if (game.progress >= 0.32 && game.progress < 0.4 && game.selectedRoute === null) {
    context.textAlign = 'center'
    context.fillText('РАЗВИЛКА — ВЫБЕРИ МАРШРУТ 1, 2, 3 ИЛИ 4', width * 0.5, horizon + 58)
    context.textAlign = 'start'
  }

  if (game.avalancheTimer >= 15 && game.avalancheTimeLeft <= 0) {
    context.fillStyle = '#d94f38'
    context.font = '800 24px Inter, sans-serif'
    context.fillText(`ЛАВИНА: ПУТЬ ${game.avalancheRoute}`, width * 0.5 - 90, 48)
  }

  if (game.rockfallActive) {
    context.fillStyle = '#f2c66d'
    context.font = '700 16px Inter, sans-serif'
    context.fillText('КАМНЕПАД ВПЕРЕДИ', width * 0.5 - 86, 72)
  }

  const snowTime = Date.now() / 40
  const flakes = game.weather === 'blizzard' ? 260 : game.weather === 'snow' ? 160 : 100
  const wind = game.weather === 'windy' ? 1.8 : 1.0
  context.fillStyle = game.weather === 'blizzard' ? 'rgba(255,255,255,0.96)' : 'rgba(255,255,255,0.72)'
  for (let flake = 0; flake < flakes; flake += 1) {
    const x = (flake * 73 + snowTime * wind * (1 + flake % 4)) % (width + 50) - 25
    const y = (flake * 53 + snowTime * 0.55 * wind) % (height + 30) - 15
    context.beginPath()
    context.arc(x, y, 1.2 + (flake % 5) * 0.36, 0, Math.PI * 2)
    context.fill()
  }

  const motionPhase = game.climbMotion > 0 ? Date.now() / 140 : game.stepMotion > 0 ? Date.now() / 135 : 0
  const playerX = width / 2 + worldX(game.progress, game.selectedRoute ?? undefined) * width * 0.18
  const climbBob = game.stepMotion > 0 ? Math.abs(Math.sin(motionPhase)) * 5 : 0
  const playerY = height * 0.72 - climbBob
  drawClimber(context, playerX, playerY, game, 2.1, motionPhase)
  drawAvalanche(context, width, height, game)
  drawSceneEffects(context, width, height, game)
}
