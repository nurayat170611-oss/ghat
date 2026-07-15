import type { GameState } from './gameState'

type Point = [number, number]

function line(context: CanvasRenderingContext2D, points: Point[], color: string, width: number) {
  context.strokeStyle = color
  context.lineWidth = width
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.beginPath()
  points.forEach(([x, y], index) => index ? context.lineTo(x, y) : context.moveTo(x, y))
  context.stroke()
}

function drawIceAxe(context: CanvasRenderingContext2D, hand: Point, tip: Point, scale: number) {
  const angle = Math.atan2(tip[1] - hand[1], tip[0] - hand[0])
  const headX = tip[0] - Math.cos(angle) * 8 * scale
  const headY = tip[1] - Math.sin(angle) * 8 * scale
  line(context, [hand, [headX, headY]], '#353f44', 5 * scale)
  context.save()
  context.translate(headX, headY)
  context.rotate(angle)
  line(context, [[-2 * scale, -12 * scale], [0, 0], [15 * scale, 4 * scale]], '#cbd8dd', 4 * scale)
  context.restore()
}

function drawCrampon(context: CanvasRenderingContext2D, foot: Point, direction: number, scale: number) {
  context.save()
  context.translate(...foot)
  context.rotate(-0.12 * direction)
  context.fillStyle = '#172126'
  context.beginPath()
  context.roundRect(-10 * scale, -5 * scale, 21 * scale, 10 * scale, 3 * scale)
  context.fill()
  context.strokeStyle = '#d5e0e3'
  context.lineWidth = 2 * scale
  for (let spike = -7; spike <= 8; spike += 5) {
    context.beginPath()
    context.moveTo(spike * scale, 4 * scale)
    context.lineTo((spike + direction * 3) * scale, 11 * scale)
    context.stroke()
  }
  context.restore()
}

function drawWall(context: CanvasRenderingContext2D, width: number, height: number, impact: Point | null) {
  const ice = context.createLinearGradient(0, 0, width, height)
  ice.addColorStop(0, '#7695a7')
  ice.addColorStop(.45, '#b9d3df')
  ice.addColorStop(1, '#557687')
  context.fillStyle = ice
  context.fillRect(0, 0, width, height)

  for (let ridge = 0; ridge < 28; ridge += 1) {
    const x = (ridge * 173) % width
    const y = (ridge * 97) % height
    context.strokeStyle = ridge % 3 ? '#e9f7fa4d' : '#385c7052'
    context.lineWidth = 2 + ridge % 5
    context.beginPath()
    context.moveTo(x, y - 100)
    context.bezierCurveTo(x - 35, y, x + 28, y + 90, x - 12, y + 210)
    context.stroke()
  }

  context.fillStyle = '#dff4f7a8'
  for (let crystal = 0; crystal < 45; crystal += 1) {
    const x = (crystal * 83 + 31) % width
    const y = (crystal * 137 + 47) % height
    context.beginPath()
    context.moveTo(x, y - 5)
    context.lineTo(x + 3, y)
    context.lineTo(x, y + 8)
    context.lineTo(x - 3, y)
    context.fill()
  }

  if (impact) {
    context.strokeStyle = '#effffff0'
    context.lineWidth = 2
    for (let crack = 0; crack < 7; crack += 1) {
      const angle = crack * Math.PI * 2 / 7
      context.beginPath()
      context.moveTo(...impact)
      context.lineTo(impact[0] + Math.cos(angle) * (18 + crack * 3), impact[1] + Math.sin(angle) * (18 + crack * 3))
      context.stroke()
    }
  }
}

export function drawIceClimb(context: CanvasRenderingContext2D, width: number, height: number, game: GameState) {
  const scale = Math.min(width / 960, height / 540)
  const centerX = width * .5
  const baseY = height * .76
  const activeSide = game.lastHand === 'right' ? 1 : -1
  const strike = game.climbMotion > 0 ? 1 - game.climbMotion / .8 : 1
  const tip: Point = [centerX + activeSide * 92 * scale, baseY - (155 - Math.min(1, strike) * 35) * scale]
  drawWall(context, width, height, game.climbMotion > 0 && strike > .62 ? tip : null)

  const hip: Point = [centerX, baseY - 48 * scale]
  const shoulder: Point = [centerX, baseY - 108 * scale]
  const plantedLeft: Point = [centerX - 77 * scale, baseY - 154 * scale]
  const plantedRight: Point = [centerX + 77 * scale, baseY - 154 * scale]
  const movingTip: Point = strike < .58
    ? [centerX + activeSide * (42 + strike * 55) * scale, baseY - (215 - strike * 100) * scale]
    : tip
  const leftTip = activeSide < 0 ? movingTip : plantedLeft
  const rightTip = activeSide > 0 ? movingTip : plantedRight
  const footShift = game.climbMotion > 0 ? Math.max(0, strike - .55) * 22 * scale : 0
  const leftFoot: Point = [centerX - 39 * scale, baseY - (activeSide > 0 ? footShift : 0)]
  const rightFoot: Point = [centerX + 39 * scale, baseY - (activeSide < 0 ? footShift : 0)]

  line(context, [[hip[0] - 10 * scale, hip[1]], [centerX - 30 * scale, baseY - 18 * scale], leftFoot], '#25343b', 15 * scale)
  line(context, [[hip[0] + 10 * scale, hip[1]], [centerX + 30 * scale, baseY - 18 * scale], rightFoot], '#25343b', 15 * scale)
  drawCrampon(context, leftFoot, -1, scale)
  drawCrampon(context, rightFoot, 1, scale)

  context.fillStyle = '#c85d3d'
  context.beginPath()
  context.roundRect(centerX - 27 * scale, shoulder[1] - 8 * scale, 54 * scale, 72 * scale, 13 * scale)
  context.fill()
  context.fillStyle = '#40332d'
  context.beginPath()
  context.roundRect(centerX - 24 * scale, shoulder[1] + 1 * scale, 48 * scale, 61 * scale, 12 * scale)
  context.fill()
  context.strokeStyle = '#9b775c'
  context.lineWidth = 3 * scale
  context.stroke()
  context.fillStyle = '#647b83'
  context.beginPath()
  context.roundRect(centerX - 19 * scale, shoulder[1] - 7 * scale, 38 * scale, 13 * scale, 5 * scale)
  context.fill()
  line(context, [[centerX - 17 * scale, shoulder[1] + 4 * scale], [centerX - 13 * scale, shoulder[1] + 54 * scale]], '#d2aa78', 3 * scale)
  line(context, [[centerX + 17 * scale, shoulder[1] + 4 * scale], [centerX + 13 * scale, shoulder[1] + 54 * scale]], '#d2aa78', 3 * scale)
  line(context, [[shoulder[0] - 20 * scale, shoulder[1]], [centerX - 48 * scale, baseY - 130 * scale], [leftTip[0] + 4 * scale, leftTip[1] + 32 * scale]], '#ad4934', 12 * scale)
  line(context, [[shoulder[0] + 20 * scale, shoulder[1]], [centerX + 48 * scale, baseY - 130 * scale], [rightTip[0] - 4 * scale, rightTip[1] + 32 * scale]], '#ad4934', 12 * scale)
  drawIceAxe(context, [leftTip[0] + 4 * scale, leftTip[1] + 32 * scale], leftTip, scale)
  drawIceAxe(context, [rightTip[0] - 4 * scale, rightTip[1] + 32 * scale], rightTip, scale)

  context.fillStyle = '#a33f2e'
  context.beginPath()
  context.arc(centerX, shoulder[1] - 23 * scale, 18 * scale, 0, Math.PI * 2)
  context.fill()
  context.fillStyle = '#eff9f9'
  context.font = `700 ${16 * scale}px Inter, sans-serif`
  context.textAlign = 'center'
  context.fillText(game.nextHand === 'left' ? 'Q · ЛЕВЫЙ ЛЕДОРУБ' : 'E · ПРАВЫЙ ЛЕДОРУБ', centerX, 40 * scale)
  context.fillStyle = '#d7edf2'
  context.font = `600 ${12 * scale}px Inter, sans-serif`
  context.fillText('Чередуй руки — ноги в кошках переставляются следом', centerX, 62 * scale)
  context.textAlign = 'start'
}
