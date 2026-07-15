import type { Session } from '@supabase/supabase-js'
import { Auth } from './Auth'

type SettingsPanelProps = {
  session: Session | null
  onClose: () => void
}

export function SettingsPanel({ session, onClose }: SettingsPanelProps) {
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="settings-panel" role="dialog" aria-modal="true" aria-labelledby="settings-title" onMouseDown={(event) => event.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Закрыть">×</button>
        <p className="menu-kicker">ПРОФИЛЬ И ИГРА</p>
        <h2 id="settings-title">Настройки</h2>
        <p className="settings-note">Войди, чтобы аккаунт сохранился и был доступен при следующем запуске.</p>
        <Auth session={session} />
        <div className="setting-row">
          <span><b>Звук</b><small>Атмосфера экспедиции</small></span>
          <input type="checkbox" defaultChecked aria-label="Включить звук" />
        </div>
      </section>
    </div>
  )
}
