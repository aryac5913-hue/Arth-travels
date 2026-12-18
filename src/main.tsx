import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// The build emits this crawlable no-JavaScript summary beside the app mount.
// Remove it before React renders so visitors only see the full application.
document.getElementById('seo-fallback')?.remove()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
