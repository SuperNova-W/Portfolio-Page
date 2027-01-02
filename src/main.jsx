import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import '@fontsource/vt323'
import './theme.css'
import {BrowserRouter} from 'react-router-dom'
import App from './App.jsx'
import { notifyMe } from './notifyMe.js'

notifyMe()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
    <App />
    </BrowserRouter>
  </StrictMode>,
)
