import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// Self-hosted display font (Fontsource), no runtime external request.
import '@fontsource/baloo-2/700.css'
import '@fontsource/baloo-2/800.css'
import '@fontsource/dancing-script/latin-600.css'
import './index.css'
import { App } from './App'
import { startAppUpdates } from './lib/app/appUpdate'

startAppUpdates()

const root = document.getElementById('root')!
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
