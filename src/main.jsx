import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './terminal.css'
// Para voltar à versão com partículas, troque por: import App from './AppParticulas.jsx'
import App from './TerminalApp.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
