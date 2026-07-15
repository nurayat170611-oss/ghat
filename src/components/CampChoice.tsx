type CampChoiceProps = {
  onRest: () => void
  onSleep: () => void
  onContinue: () => void
}

export function CampChoice({ onRest, onSleep, onContinue }: CampChoiceProps) {
  return (
    <div className="camp-choice" role="dialog" aria-modal="true" aria-labelledby="camp-title">
      <p className="camp-choice__kicker">БЕЗОПАСНОЕ МЕСТО</p>
      <h2 id="camp-title">Ты добрался до палатки</h2>
      <p>Что будешь делать перед следующим участком подъёма?</p>
      <div className="camp-choice__actions">
        <button onClick={onRest}><span>☕</span><b>Отдохнуть</b><small>+40 сил · +35 тепла · 2 часа</small></button>
        <button onClick={onSleep}><span>☾</span><b>Переночевать</b><small>Полное восстановление · до утра</small></button>
        <button className="camp-continue" onClick={onContinue}><span>↑</span><b>Идти дальше</b><small>Продолжить восхождение</small></button>
      </div>
    </div>
  )
}
