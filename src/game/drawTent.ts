type TentOptions = {
  x: number
  y: number
  scale: number
  label: string
  playerTent?: boolean
}

export function drawTent(
  context: CanvasRenderingContext2D,
  { x, y, scale, label, playerTent = false }: TentOptions,
) {
  const size = Math.max(.45, scale)

  context.fillStyle = 'rgba(28, 39, 44, .2)'
  context.beginPath()
  context.ellipse(x, y + 7 * size, 29 * size, 7 * size, 0, 0, Math.PI * 2)
  context.fill()

  context.fillStyle = playerTent ? '#d96a36' : '#e8a742'
  context.beginPath()
  context.moveTo(x, y - 28 * size)
  context.lineTo(x - 32 * size, y + 7 * size)
  context.lineTo(x + 32 * size, y + 7 * size)
  context.closePath()
  context.fill()

  context.fillStyle = playerTent ? '#ad422c' : '#c9792d'
  context.beginPath()
  context.moveTo(x, y - 28 * size)
  context.lineTo(x + 32 * size, y + 7 * size)
  context.lineTo(x + 4 * size, y + 7 * size)
  context.closePath()
  context.fill()

  context.fillStyle = '#26343b'
  context.beginPath()
  context.moveTo(x, y - 20 * size)
  context.lineTo(x - 8 * size, y + 7 * size)
  context.lineTo(x + 8 * size, y + 7 * size)
  context.closePath()
  context.fill()

  context.strokeStyle = '#f5e6c4'
  context.lineWidth = 1.5 * size
  context.beginPath()
  context.moveTo(x, y - 28 * size)
  context.lineTo(x, y + 7 * size)
  context.moveTo(x - 32 * size, y + 7 * size)
  context.lineTo(x + 32 * size, y + 7 * size)
  context.stroke()

  if (size > .55) {
    context.font = `700 ${Math.max(10, 11 * size)}px Inter, sans-serif`
    context.textAlign = 'center'
    context.fillStyle = '#34444b'
    context.fillText(label, x, y + 23 * size)
    context.textAlign = 'start'
  }
}
