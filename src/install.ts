import { useEffect, useState } from 'react'

interface InstallPrompt extends Event {
  prompt(): Promise<unknown>
}

const webInstall = import.meta.env.MODE !== 'native'

export function useInstallPrompt() {
  const [prompt, setPrompt] = useState<InstallPrompt>()
  const [installed, setInstalled] = useState(() =>
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
  const [showInstructions, setShowInstructions] = useState(false)

  useEffect(() => {
    if (!webInstall || installed) return

    function rememberPrompt(event: Event) {
      event.preventDefault()
      setPrompt(event as InstallPrompt)
    }

    function onInstall() {
      setInstalled(true)
      setPrompt(undefined)
    }

    window.addEventListener('beforeinstallprompt', rememberPrompt)
    window.addEventListener('appinstalled', onInstall)
    return () => {
      window.removeEventListener('beforeinstallprompt', rememberPrompt)
      window.removeEventListener('appinstalled', onInstall)
    }
  }, [installed])

  const instructions = navigator.vendor === 'Apple Computer, Inc.'
    ? ('ontouchstart' in window
      ? 'In Safari, tap Share, then Add to Home Screen. Choose Open as Web App if it appears.'
      : 'In Safari, choose File, then Add to Dock.')
    : 'Open your browser menu and choose its install or add-to-home-screen option if available.'

  async function install() {
    if (!webInstall || installed) return

    if (!prompt) {
      setShowInstructions(visible => !visible)
      return
    }
    setPrompt(undefined)
    try {
      await prompt.prompt()
    } catch {
      setShowInstructions(true)
    }
  }

  return {
    canInstall: webInstall && !installed && (prompt !== undefined || showInstructions || navigator.vendor === 'Apple Computer, Inc.'),
    install,
    installInstructions: webInstall && !installed && showInstructions ? instructions : undefined,
  }
}
