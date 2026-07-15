import type { GameState } from './gameState'

export function drawAvalanche(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  game: GameState,
) {
  if (game.avalancheTimeLeft <= 0) return
  const progress = Math.min(1, 1 - game.avalancheTimeLeft / 2.2)
  const routeShift = ({ 1: -.2, 2: -.07, 3: .07, 4: .2 })[game.avalancheRoute] * width
  const centerX = width * .5 + routeShift * (1 - progress * .35)
  const frontY = height * (.31 + progress * .56)
  const cloudWidth = width * (.12 + progress * .52)
  const cloudHeight = height * (.08 + progress * .22)

  context.save()
  context.shadowColor = 'rgba(28, 48, 59, .32)'
  context.shadowBlur = 18
  const snow = context.createLinearGradient(0, frontY - cloudHeight, 0, frontY + cloudHeight)
  snow.addColorStop(0, 'rgba(224, 240, 246, .82)')
  snow.addColorStop(.55, 'rgba(250, 253, 252, .98)')
  snow.addColorStop(1, 'rgba(169, 198, 210, .94)')
  context.fillStyle = snow
  context.beginPath()
  context.moveTo(centerX - cloudWidth, frontY + cloudHeight * .55)
  for (let point = 0; point <= 12; point += 1) {
    const ratio = point / 12
    const x = centerX - cloudWidth + ratio * cloudWidth * 2
    const wave = Math.sin(ratio * Math.PI * 5 + progress * 8) * cloudHeight * .18
    context.lineTo(x, frontY - cloudHeight * (.62 + Math.sin(ratio * Math.PI) * .35) + wave)
  }
  context.lineTo(centerX + cloudWidth, frontY + cloudHeight * .62)
  context.quadraticCurveTo(centerX, frontY + cloudHeight, centerX - cloudWidth, frontY + cloudHeight * .55)
  context.fill()
  context.restore()

  context.fillStyle = 'rgba(255,255,255,.9)'
  for (let particle = 0; particle < 55; particle += 1) {
    const seed = (particle * 47) % 101 / 101
    const angle = particle * 2.37
    const radius = cloudWidth * seed
    const x = centerX + Math.cos(angle) * radius
    const y = frontY - cloudHeight * .25 + Math.sin(angle * 1.7) * cloudHeight * .72
    const size = 1.5 + (particle % 5) * (1 + progress * 1.2)
    context.beginPath()
    context.arc(x, y, size, 0, Math.PI * 2)
    context.fill()
  }

  context.fillStyle = '#78909b'
  for (let chunk = 0; chunk < 8; chunk += 1) {
    const x = centerX + ((chunk * 83) % 140 - 70) * (1 + progress * 1.5)
    const y = frontY - cloudHeight * .2 + (chunk % 3) * 13
    const size = 4 + (chunk % 4) * 2
    context.beginPath()
    context.moveTo(x, y - size)
    context.lineTo(x + size, y)
    context.lineTo(x + 2, y + size)
    context.lineTo(x - size, y + 2)
    context.closePath()
    context.fill()
  }

  context.fillStyle = `rgba(220, 241, 248, ${progress * .24})`
  context.fillRect(0, 0, width, height)
}
