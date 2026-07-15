import { useCallback, useEffect, useRef, useState } from 'react'
import { drawGame } from '../game/drawGame'
import { camps, chooseRoute, climbWithHand, createGame, drink, eatFood, placeTent, recoverAtCamp, takeStep, updateGame, type GameState } from '../game/gameState'
import { GameHud } from './GameHud'
import { CampChoice } from './CampChoice'

const russianKeys: Record<string, string> = {
  'в': 'd',
  'ф': 'a',
  'й': 'q',
  'у': 'e',
  'ц': 'w',
}

const normalizeKey = (key: string) => russianKeys[key.toLowerCase()] ?? key.toLowerCase()

export function EverestGame({ onExit }: { onExit: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const gameRef = useRef<GameState>(createGame())
  const keysRef = useRef(new Set<string>())
  const campPromptRef = useRef<number | null>(null)
  const dismissedCampRef = useRef<number | null>(null)
  const [game, setGame] = useState(gameRef.current)
  const [campPrompt, setCampPrompt] = useState<number | null>(null)

  const restart = useCallback(() => {
    gameRef.current = createGame()
    campPromptRef.current = null
    dismissedCampRef.current = null
    setCampPrompt(null)
    setGame(gameRef.current)
  }, [])

  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      const key = normalizeKey(event.key)
      keysRef.current.add(key)
      if (campPromptRef.current !== null) return
      if (event.repeat) return
      if (key === 'q') gameRef.current = climbWithHand(gameRef.current, 'left')
      if (key === 'e') gameRef.current = climbWithHand(gameRef.current, 'right')
      if (key === '1') gameRef.current = chooseRoute(gameRef.current, 1)
      if (key === '2') gameRef.current = chooseRoute(gameRef.current, 2)
      if (key === '3') gameRef.current = chooseRoute(gameRef.current, 3)
      if (key === '4') gameRef.current = chooseRoute(gameRef.current, 4)
      if (key === 't') gameRef.current = placeTent(gameRef.current)
      if (key === 'f') gameRef.current = eatFood(gameRef.current)
      if (key === 'r') gameRef.current = drink(gameRef.current)
    }
    const release = (event: KeyboardEvent) => keysRef.current.delete(normalizeKey(event.key))
    window.addEventListener('keydown', press)
    window.addEventListener('keyup', release)
    return () => {
      window.removeEventListener('keydown', press)
      window.removeEventListener('keyup', release)
    }
  }, [])

  useEffect(() => {
    let frame = 0
    let previous = performance.now()
    const loop = (now: number) => {
      const delta = Math.min((now - previous) / 1000, 0.05)
      previous = now
      let nextGame = gameRef.current
      if (campPromptRef.current === null) {
        nextGame = updateGame(nextGame, keysRef.current, delta)
        if (keysRef.current.has('d') || keysRef.current.has('arrowright')) nextGame = takeStep(nextGame, 1)
        if (keysRef.current.has('a') || keysRef.current.has('arrowleft')) nextGame = takeStep(nextGame, -1)
      }
      gameRef.current = nextGame
      const campSites = [...camps.slice(1, -1), ...nextGame.tents]
      const nearbyCamp = campSites.find((camp) => Math.abs(camp - nextGame.progress) < .014)
      if (dismissedCampRef.current !== null && Math.abs(dismissedCampRef.current - nextGame.progress) > .035) dismissedCampRef.current = null
      if (nearbyCamp !== undefined && dismissedCampRef.current !== nearbyCamp && campPromptRef.current === null) {
        campPromptRef.current = nearbyCamp
        setCampPrompt(nearbyCamp)
        keysRef.current.clear()
      }
      const canvas = canvasRef.current
      if (canvas) drawGame(canvas, gameRef.current)
      setGame({ ...gameRef.current })
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(frame)
  }, [])

  const finishCampChoice = (overnight?: boolean) => {
    if (campPromptRef.current === null) return
    if (overnight !== undefined) gameRef.current = recoverAtCamp(gameRef.current, overnight)
    dismissedCampRef.current = campPromptRef.current
    campPromptRef.current = null
    setCampPrompt(null)
    setGame({ ...gameRef.current })
  }

  return (
    <main className="game-page">
      <header className="game-title">
        <div><span>ПЕРВАЯ ЭКСПЕДИЦИЯ</span><h1>Путь к Эвересту</h1></div>
        <div className="game-header-actions"><button className="back-button" onClick={onExit}>← Меню</button><button className="restart" onClick={restart}>Начать заново</button></div>
      </header>
      <GameHud game={game} />
      <section className="game-frame">
        <canvas ref={canvasRef} width={960} height={540} aria-label="Горный маршрут" />
        {game.status !== 'playing' && (
          <div className="game-result">
            <h2>{game.status === 'won' ? 'Базовый лагерь достигнут!' : game.status === 'fallen' ? 'Ты сорвался со склона!' : game.status === 'avalanche' ? 'Тебя накрыла лавина!' : game.status === 'route' ? 'Маршрут закончился обрывом!' : 'Ты замёрз'}</h2>
            <p>{game.status === 'won' ? 'Ты случайно выбрал безопасный маршрут.' : game.status === 'fallen' ? 'Нажимай шаг регулярно, не задерживайся на склоне.' : game.status === 'avalanche' ? 'При предупреждении спрячься у палатки или удерживай W.' : game.status === 'route' ? 'В новой экспедиции правильный путь может измениться.' : 'Отдыхай и согревайся у палаток.'}</p>
            <button onClick={restart}>Попробовать ещё раз</button>
          </div>
        )}
        {campPrompt !== null && (
          <CampChoice
            onRest={() => finishCampChoice(false)}
            onSleep={() => finishCampChoice(true)}
            onContinue={() => finishCampChoice()}
          />
        )}
      </section>
      <p className="controls"><b>D / →</b> — вперёд · <b>1–4</b> — выбрать путь · <b>Q / E</b> — карабкаться · <b>W / ↑</b> — лавина · <b>T</b> — палатка · <b>F</b> — еда · <b>R</b> — напиток</p>
    </main>
  )
}
