import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import Tester from './Tester'
import Shared from './Shared'
import './site.css'

const path = window.location.pathname.replace(/\/+$/, '')
const shared = path.match(/^\/(article|boutique)\/(\d+)$/)  // lien partagé depuis l'app
const page = path === '/tester' ? <Tester /> : shared ? <Shared kind={shared[1]} id={shared[2]} /> : <App />
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {page}
  </React.StrictMode>
)
