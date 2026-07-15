import { useEffect, useState } from 'react'
import type { Session } from '@supabase/supabase-js'
import { EverestGame } from './components/EverestGame'
import { MainMenu } from './components/MainMenu'
import { SettingsPanel } from './components/SettingsPanel'
import { supabase } from './lib/supabase'

type Screen = 'menu' | 'game' | 'settings'

export default function App() {
  const [screen, setScreen] = useState<Screen>('menu')
  const [session, setSession] = useState<Session | null>(null)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  if (screen === 'game') {
    return <EverestGame onExit={() => setScreen('menu')} />
  }

  return (
    <>
      <MainMenu
        accountName={session?.user.user_metadata.full_name ?? (session?.user.is_anonymous ? 'Гость' : null)}
        onPlay={() => setScreen('game')}
        onSettings={() => setScreen('settings')}
      />
      {screen === 'settings' && (
        <SettingsPanel session={session} onClose={() => setScreen('menu')} />
      )}
    </>
  )
}
