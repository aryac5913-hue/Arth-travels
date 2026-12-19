import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Move legacy hash URLs to real paths before React renders. This keeps old
// links such as /#/about and /#/destinations/goa usable on the www domain.
if (!import.meta.env.BASE_URL.startsWith('/Arth-travels/') && window.location.hash.startsWith('#/')) {
  const legacyUrl = window.location.hash.slice(1)
  const [legacyPath, legacySearch = ''] = legacyUrl.split('?')
  const segments = legacyPath.split('/').filter(Boolean)
  const isMarathi = segments[0] === 'mr'
  const routeSegments = isMarathi ? segments.slice(1) : segments
  const normalizedSegments = routeSegments[0] === 'home' ? [] : routeSegments
  const pathSegments = [...(isMarathi ? ['mr'] : []), ...normalizedSegments]
  const pathname = pathSegments.length ? `/${pathSegments.join('/')}/` : isMarathi ? '/mr/' : '/'
  const search = legacySearch ? `?${legacySearch}` : window.location.search
  window.history.replaceState(null, '', `${pathname}${search}`)
}

// The build emits this crawlable no-JavaScript summary beside the app mount.
// Remove it before React renders so visitors only see the full application.
document.getElementById('seo-fallback')?.remove()

function AppReady() {
  React.useLayoutEffect(() => {
    document.documentElement.classList.remove('js-loading')
  }, [])
  return <App />
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppReady />
  </React.StrictMode>,
)
