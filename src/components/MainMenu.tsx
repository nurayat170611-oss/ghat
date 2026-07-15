type MainMenuProps = {
  accountName: string | null
  onPlay: () => void
  onSettings: () => void
}

export function MainMenu({ accountName, onPlay, onSettings }: MainMenuProps) {
  return (
    <main className="menu-page">
      <div className="menu-mountains" aria-hidden="true">
        <i /><i /><i />
      </div>
      <section className="menu-card">
        <p className="menu-kicker">ПЕРВАЯ ЭКСПЕДИЦИЯ</p>
        <h1>Путь к<br /><em>Эвересту</em></h1>
        <p className="menu-description">
          Пройди опасный маршрут, сохрани силы и доберись до базового лагеря.
        </p>
        {accountName && <p className="account-chip">● {accountName}</p>}
        <div className="menu-actions">
          <button className="menu-play" onClick={onPlay}>Играть <span>→</span></button>
          <button className="menu-settings" onClick={onSettings}>⚙ Настройки</button>
        </div>
      </section>
      <p className="menu-footnote">8848 М · ДЖОМОлУНГМА · ГИМАЛАИ</p>
    </main>
  )
}
