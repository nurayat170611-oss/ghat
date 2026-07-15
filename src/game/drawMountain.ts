import type { GameState } from './gameState'

function ridge(
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  points: Array<[number, number]>,
  color: string,
) {
  context.fillStyle = color
  context.beginPath()
  context.moveTo(0, height)
  points.forEach(([x, y]) => context.lineTo(x * width, y * height))
  context.lineTo(width, height)
  context.closePath()
  context.fill()
}

export function drawMountain(context: CanvasRenderingContext2D, width: number, height: number, game: GameState) {
  const night = game.timeOfDay >= 18 || game.timeOfDay < 6
  const overcast = game.weather === 'snow' || game.weather === 'blizzard'
  const sky = context.createLinearGradient(0, 0, 0, height)
  sky.addColorStop(0, night ? '#101824' : overcast ? '#5e707b' : '#557d96')
  sky.addColorStop(.52, night ? '#26384c' : overcast ? '#a5b1b6' : '#b9cfdb')
  sky.addColorStop(1, night ? '#516273' : '#e5edf0')
  context.fillStyle = sky
  context.fillRect(0, 0, width, height)

  context.fillStyle = night ? '#d9e6ed' : '#fff7dd'
  context.globalAlpha = overcast ? .16 : .72
  context.beginPath()
  context.arc(width * .78, height * .13, night ? 17 : 27, 0, Math.PI * 2)
  context.fill()
  context.globalAlpha = 1

  if (!night && !overcast) {
    const haze = context.createRadialGradient(width * .78, height * .13, 5, width * .78, height * .13, width * .38)
    haze.addColorStop(0, 'rgba(255,247,216,.24)')
    haze.addColorStop(1, 'rgba(255,255,255,0)')
    context.fillStyle = haze
    context.fillRect(0, 0, width, height * .65)
  }

  if (overcast) {
    const cover = context.createLinearGradient(0, 0, 0, height * .42)
    cover.addColorStop(0, 'rgba(48,62,70,.34)')
    cover.addColorStop(1, 'rgba(211,221,224,.08)')
    context.fillStyle = cover
    context.fillRect(0, 0, width, height * .46)
  }

  context.fillStyle = night ? 'rgba(190,207,218,.1)' : 'rgba(239,247,249,.2)'
  for (let cloud = 0; cloud < 7; cloud += 1) {
    const x = (cloud * 193 + 40) % width
    const y = height * (.12 + (cloud % 3) * .07)
    context.beginPath()
    context.ellipse(x, y, 70 + cloud * 5, 11 + cloud % 3 * 4, -.08, 0, Math.PI * 2)
    context.fill()
  }

  ridge(context, width, height, [[0, .5], [.13, .31], [.24, .44], [.39, .2], [.55, .46], [.72, .27], [.88, .43], [1, .32]], night ? '#526474' : '#9db0bb')
  ridge(context, width, height, [[0, .57], [.18, .4], [.29, .5], [.48, .28], [.63, .51], [.8, .36], [1, .54]], night ? '#3d5060' : '#718894')

  context.fillStyle = night ? '#324755' : '#607b88'
  context.beginPath()
  context.moveTo(width * .18, height * .4)
  context.lineTo(width * .39, height * .2)
  context.lineTo(width * .34, height * .39)
  context.lineTo(width * .29, height * .5)
  context.closePath()
  context.fill()
  context.fillStyle = night ? '#667987' : '#aebfc7'
  context.beginPath()
  context.moveTo(width * .48, height * .28)
  context.lineTo(width * .63, height * .51)
  context.lineTo(width * .55, height * .46)
  context.lineTo(width * .39, height * .2)
  context.closePath()
  context.fill()

  context.fillStyle = night ? '#a9bac5' : '#e7f0f3'
  context.beginPath()
  context.moveTo(width * .18, height * .4)
  context.lineTo(width * .39, height * .2)
  context.lineTo(width * .34, height * .39)
  context.lineTo(width * .47, height * .29)
  context.lineTo(width * .55, height * .46)
  context.closePath()
  context.fill()
  context.beginPath()
  context.moveTo(width * .63, height * .51)
  context.lineTo(width * .72, height * .27)
  context.lineTo(width * .79, height * .42)
  context.lineTo(width * .86, height * .38)
  context.closePath()
  context.fill()

  const slope = context.createLinearGradient(0, height * .34, 0, height)
  slope.addColorStop(0, night ? '#8194a2' : '#cbd9df')
  slope.addColorStop(.48, night ? '#a8b8c2' : '#e6eef1')
  slope.addColorStop(1, night ? '#cad4d9' : '#f8fbfb')
  context.fillStyle = slope
  context.beginPath()
  context.moveTo(0, height * .58)
  context.bezierCurveTo(width * .18, height * .45, width * .33, height * .62, width * .5, height * .36)
  context.bezierCurveTo(width * .68, height * .59, width * .8, height * .45, width, height * .57)
  context.lineTo(width, height)
  context.lineTo(0, height)
  context.closePath()
  context.fill()

  context.strokeStyle = night ? '#6e8290' : '#9db2bc'
  context.lineWidth = 2
  for (let rock = 0; rock < 24; rock += 1) {
    const x = (rock * 181 + 47) % width
    const y = height * (.5 + ((rock * 67) % 48) / 100)
    context.beginPath()
    context.moveTo(x - 18, y + 11)
    context.lineTo(x, y - 8 - rock % 9)
    context.lineTo(x + 24, y + 13)
    context.stroke()
  }

  context.fillStyle = night ? 'rgba(39,59,70,.55)' : 'rgba(91,116,127,.42)'
  for (let facet = 0; facet < 18; facet += 1) {
    const x = (facet * 149 + 29) % width
    const y = height * (.54 + ((facet * 41) % 35) / 100)
    const size = 22 + facet % 5 * 11
    context.beginPath()
    context.moveTo(x, y - size)
    context.lineTo(x + size * .8, y + size * .35)
    context.lineTo(x - size * .65, y + size * .55)
    context.closePath()
    context.fill()
  }

  context.strokeStyle = 'rgba(255,255,255,.62)'
  context.lineWidth = 5
  context.beginPath()
  context.moveTo(0, height * .69)
  context.bezierCurveTo(width * .22, height * .56, width * .35, height * .76, width * .55, height * .59)
  context.bezierCurveTo(width * .72, height * .48, width * .84, height * .64, width, height * .52)
  context.stroke()

  context.strokeStyle = night ? 'rgba(42,65,78,.55)' : 'rgba(72,112,130,.42)'
  context.lineWidth = 3
  for (let crack = 0; crack < 11; crack += 1) {
    const x = (crack * 127 + 73) % width
    const y = height * (.62 + (crack % 4) * .075)
    context.beginPath()
    context.moveTo(x - 25, y)
    context.bezierCurveTo(x - 9, y - 8, x + 12, y + 10, x + 32, y - 2)
    context.stroke()
    context.strokeStyle = 'rgba(255,255,255,.55)'
    context.lineWidth = 1
    context.beginPath()
    context.moveTo(x - 23, y - 3)
    context.bezierCurveTo(x - 8, y - 10, x + 13, y + 7, x + 31, y - 5)
    context.stroke()
    context.strokeStyle = night ? 'rgba(42,65,78,.55)' : 'rgba(72,112,130,.42)'
    context.lineWidth = 3
  }

  for (let boulder = 0; boulder < 10; boulder += 1) {
    const side = boulder % 2 ? 1 : -1
    const x = width * .5 + side * (width * (.34 + (boulder % 4) * .07))
    const y = height * (.72 + (boulder % 3) * .1)
    const size = 18 + (boulder % 5) * 8
    context.fillStyle = night ? '#263b47' : '#536d78'
    context.beginPath()
    context.moveTo(x - size, y + size * .5)
    context.lineTo(x - size * .5, y - size * .55)
    context.lineTo(x + size * .35, y - size * .8)
    context.lineTo(x + size, y + size * .45)
    context.closePath()
    context.fill()
    context.fillStyle = night ? '#4d626d' : '#8fa4ad'
    context.beginPath()
    context.moveTo(x - size * .5, y - size * .55)
    context.lineTo(x + size * .35, y - size * .8)
    context.lineTo(x + size * .12, y)
    context.closePath()
    context.fill()
    context.fillStyle = 'rgba(245,251,252,.72)'
    context.beginPath()
    context.ellipse(x - size * .06, y - size * .56, size * .5, size * .16, -.12, 0, Math.PI * 2)
    context.fill()
  }
}
