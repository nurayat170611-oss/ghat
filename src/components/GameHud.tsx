import type { GameState } from '../game/gameState'

function Meter({ label, value }: { label: string; value: number }) {
  return (
    <div className="meter">
      <div><span>{label}</span><strong>{Math.round(value)}%</strong></div>
      <div className="meter__track"><i style={{ width: `${value}%` }} /></div>
    </div>
  )
}

export function GameHud({ game }: { game: GameState }) {
  return (
    <section className="hud">
      <div className="altitude"><span>ВЫСОТА</span><strong>{Math.round(game.altitude)} м</strong></div>
      <Meter label="СИЛЫ" value={game.energy} />
      <Meter label="ТЕПЛО" value={game.warmth} />
      <div className="hud-items">
        <div className="hud-item"><span>Погода</span><strong>{game.weather}</strong></div>
        <div className="hud-item"><span>Время</span><strong>{String(Math.floor(game.timeOfDay)).padStart(2, '0')}:00</strong></div>
      </div>
      <div className="hud-items"><div className="hud-item"><span>Болезнь</span><strong>{Math.round(game.sickness)}%</strong></div></div>
      <div className="hud-items">
        <div className="hud-item"><span>Еда</span><strong>{game.foodCount}</strong></div>
        <div className="hud-item"><span>Напиток</span><strong>{game.drinkCount}</strong></div>
      </div>
      <div className="goal"><span>ЦЕЛЬ</span><strong>5 364 м</strong></div>
    </section>
  )
}
