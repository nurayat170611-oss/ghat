import type { GameState } from './gameState'

export function drawSceneEffects(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  game: GameState,
) {
  const storm = game.weather === 'blizzard'
  const windy = game.weather === 'windy' || storm
  const time = Date.now() / 1000

  if (windy) {
    context.strokeStyle = storm ? 'rgba(255,255,255,.42)' : 'rgba(230,242,246,.2)'
    context.lineWidth = storm ? 2.2 : 1.2
    for (let gust = 0; gust < (storm ? 34 : 16); gust += 1) {
      const x = (gust * 113 + time * 210) % (width + 180) - 120
      const y = (gust * 71) % height
      const length = 35 + gust % 7 * 9
      context.beginPath()
      context.moveTo(x, y)
      context.lineTo(x + length, y - length * .14)
      context.stroke()
    }
  }

  if (game.warmth < 45) {
    const frost = context.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * .28,
      width / 2,
      height / 2,
      Math.max(width, height) * .69,
    )
    const opacity = Math.min(.62, (45 - game.warmth) / 65)
    frost.addColorStop(0, 'rgba(214,239,246,0)')
    frost.addColorStop(.7, `rgba(190,224,234,${opacity * .25})`)
    frost.addColorStop(1, `rgba(225,247,250,${opacity})`)
    context.fillStyle = frost
    context.fillRect(0, 0, width, height)
  }

  const vignette = context.createRadialGradient(
    width / 2,
    height * .48,
    Math.min(width, height) * .22,
    width / 2,
    height * .48,
    Math.max(width, height) * .68,
  )
  vignette.addColorStop(.42, 'rgba(13,27,34,0)')
  vignette.addColorStop(1, 'rgba(13,27,34,.3)')
  context.fillStyle = vignette
  context.fillRect(0, 0, width, height)

  context.fillStyle = 'rgba(255,255,255,.035)'
  for (let grain = 0; grain < 90; grain += 1) {
    const x = (grain * 193 + Math.floor(time * 5) * 17) % width
    const y = (grain * 109 + 31) % height
    context.fillRect(x, y, 1.5, 1.5)
  }
}
