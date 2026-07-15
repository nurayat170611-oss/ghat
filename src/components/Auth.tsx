import { useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

export function Auth({ session }: { session: Session | null }) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  async function run(action: () => Promise<{ error: Error | null }>) {
    setBusy(true)
    setMessage('')
    const { error } = await action()
    if (error) setMessage(error.message)
    setBusy(false)
  }

  async function signInWithGoogle() {
    setBusy(true)
    setMessage('')
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    })
    if (error) {
      setMessage('Не удалось открыть вход Google. Проверь настройки провайдера в Supabase.')
      setBusy(false)
    }
  }

  if (session) {
    const name = session.user.user_metadata.full_name
      ?? session.user.email
      ?? 'Гостевой аккаунт'
    return (
      <div className="auth-current">
        <div className="auth-avatar">{name.slice(0, 1).toUpperCase()}</div>
        <span><b>{name}</b><small>{session.user.is_anonymous ? 'Данные хранятся на этом устройстве' : 'Аккаунт подключён'}</small></span>
        <button disabled={busy} onClick={() => run(() => supabase.auth.signOut())}>Выйти</button>
      </div>
    )
  }

  return (
    <div className="auth-options">
      <button className="google-button" disabled={busy} onClick={signInWithGoogle}>
        <span>G</span> Продолжить с Google
      </button>
      <div className="auth-divider"><i />или<i /></div>
      <button className="guest-button" disabled={busy} onClick={() => run(() => supabase.auth.signInAnonymously())}>
        Играть как гость
      </button>
      {message && <p className="auth-message">{message}</p>}
    </div>
  )
}
