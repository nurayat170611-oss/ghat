import type { GameState } from './gameState'

type Point = [number, number]

function limb(context: CanvasRenderingContext2D, points: Point[], color: string, width: number) {
  context.strokeStyle = color
  context.lineWidth = width
  context.lineCap = 'round'
  context.lineJoin = 'round'
  context.beginPath()
  points.forEach(([x, y], index) => index ? context.lineTo(x, y) : context.moveTo(x, y))
  context.stroke()
}

function boot(context: CanvasRenderingContext2D, x: number, y: number, direction: number, size: number) {
  context.save()
  context.translate(x, y)
  context.rotate(direction * 0.08)
  context.fillStyle = '#182229'
  context.beginPath()
  context.roundRect(-5 * size, -2 * size, 13 * size, 5 * size, 2 * size)
  context.fill()
  context.strokeStyle = '#8fa2aa'
  context.lineWidth = size
  context.beginPath()
  context.moveTo(-3 * size, 1 * size)
  context.lineTo(7 * size, 1 * size)
  context.stroke()
  context.restore()
}

export function drawClimber(context: CanvasRenderingContext2D, x: number, y: number, game: GameState, scale = 1, phase = 0) {
  const size = Math.max(0.5, scale)
  const moving = game.stepMotion > 0
  const cycle = moving ? phase : 0
  const swing = Math.sin(cycle)
  const opposite = Math.sin(cycle + Math.PI)
  const bob = moving ? Math.abs(Math.cos(cycle)) * 1.7 * size : 0
  const bodyY = y - bob
  const hipY = bodyY + 12 * size
  const shoulderY = bodyY - 7 * size
  const stride = moving ? 8 * size : 2 * size
  const kneeLiftLeft = moving ? Math.max(0, swing) * 5 * size : 0
  const kneeLiftRight = moving ? Math.max(0, opposite) * 5 * size : 0

  const leftKnee: Point = [x - 4 * size + swing * stride * 0.35, hipY + 12 * size - kneeLiftLeft]
  const rightKnee: Point = [x + 4 * size + opposite * stride * 0.35, hipY + 12 * size - kneeLiftRight]
  const leftFoot: Point = [x - 5 * size + swing * stride, hipY + 25 * size - kneeLiftLeft * 0.35]
  const rightFoot: Point = [x + 5 * size + opposite * stride, hipY + 25 * size - kneeLiftRight * 0.35]

  context.fillStyle = 'rgba(24, 34, 41, 0.16)'
  context.beginPath()
  context.ellipse(x, hipY + 29 * size, 18 * size, 4 * size, 0, 0, Math.PI * 2)
  context.fill()

  limb(context, [[x - 4 * size, hipY], leftKnee, leftFoot], '#26343b', 6 * size)
  limb(context, [[x + 4 * size, hipY], rightKnee, rightFoot], '#26343b', 6 * size)
  boot(context, leftFoot[0], leftFoot[1], swing, size)
  boot(context, rightFoot[0], rightFoot[1], opposite, size)

  const armSwing = moving ? swing * 7 * size : 0
  const leftHand: Point = [x - 9 * size - armSwing, bodyY + 15 * size]
  const rightHand: Point = [x + 9 * size + armSwing, bodyY + 15 * size]
  limb(context, [[x - 7 * size, shoulderY], [x - 11 * size - armSwing * 0.45, bodyY + 4 * size], leftHand], '#b94f35', 5 * size)
  limb(context, [[x + 7 * size, shoulderY], [x + 11 * size + armSwing * 0.45, bodyY + 4 * size], rightHand], '#b94f35', 5 * size)
  limb(context, [leftHand, [leftHand[0] - 3 * size, hipY + 31 * size]], '#56666c', 1.4 * size)
  limb(context, [rightHand, [rightHand[0] + 3 * size, hipY + 31 * size]], '#56666c', 1.4 * size)
  context.fillStyle = '#202b30'
  context.beginPath()
  context.arc(...leftHand, 3 * size, 0, Math.PI * 2)
  context.arc(...rightHand, 3 * size, 0, Math.PI * 2)
  context.fill()

  context.fillStyle = game.resting ? '#d5a853' : '#c95d3b'
  context.beginPath()
  context.roundRect(x - 8 * size, bodyY - 10 * size, 16 * size, 25 * size, 5 * size)
  context.fill()
  context.fillStyle = 'rgba(255, 184, 128, .28)'
  context.beginPath()
  context.roundRect(x - 7 * size, bodyY - 8 * size, 4 * size, 20 * size, 2 * size)
  context.fill()
  context.strokeStyle = '#f1a076'
  context.beginPath()
  context.moveTo(x, bodyY - 8 * size)
  context.lineTo(x, bodyY + 12 * size)
  context.stroke()
  context.strokeStyle = '#e3b84f'
  context.lineWidth = 2 * size
  context.beginPath()
  context.moveTo(x - 8 * size, hipY + 2 * size)
  context.lineTo(x + 8 * size, hipY + 2 * size)
  context.moveTo(x - 5 * size, hipY + 2 * size)
  context.lineTo(x - 2 * size, hipY + 10 * size)
  context.moveTo(x + 5 * size, hipY + 2 * size)
  context.lineTo(x + 2 * size, hipY + 10 * size)
  context.stroke()

  const packSway = moving ? swing * 1.2 * size : 0
  context.fillStyle = '#3e312b'
  context.beginPath()
  context.roundRect(x - 10 * size + packSway, bodyY - 8 * size, 20 * size, 29 * size, 6 * size)
  context.fill()
  context.strokeStyle = '#8f6c55'
  context.lineWidth = 1.5 * size
  context.stroke()
  context.fillStyle = '#594238'
  context.beginPath()
  context.roundRect(x - 8 * size + packSway, bodyY + 9 * size, 16 * size, 9 * size, 3 * size)
  context.fill()
  context.strokeStyle = '#d0aa79'
  context.lineWidth = 1.4 * size
  context.beginPath()
  context.moveTo(x - 7 * size + packSway, bodyY - 5 * size)
  context.lineTo(x - 5 * size + packSway, bodyY + 17 * size)
  context.moveTo(x + 7 * size + packSway, bodyY - 5 * size)
  context.lineTo(x + 5 * size + packSway, bodyY + 17 * size)
  context.stroke()
  context.fillStyle = '#71868d'
  context.beginPath()
  context.roundRect(x - 8 * size + packSway, bodyY - 12 * size, 16 * size, 6 * size, 3 * size)
  context.fill()

  context.fillStyle = '#b74b35'
  context.beginPath()
  context.arc(x, bodyY - 18 * size, 8 * size, 0, Math.PI * 2)
  context.fill()
  context.fillStyle = '#742f27'
  context.beginPath()
  context.arc(x, bodyY - 19 * size, 5.5 * size, 0, Math.PI * 2)
  context.fill()
}
