import React from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/800.css'
import '@fontsource/barlow-condensed/700-italic.css'
import '@fontsource/barlow-condensed/800-italic.css'
import '@fontsource/permanent-marker/400.css'
import './styles.css'
import App from './App.jsx'
import { initScroll } from './anim.js'

initScroll()
createRoot(document.getElementById('root')).render(<App />)
