import { defineConfig, loadEnv, type HtmlTagDescriptor, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'
import { posterItineraries } from './src/lib/poster-itineraries'
import { posterDays } from './src/lib/tour-days'

import siteConfiguration from './.figma/make/site.json'


// Vite config — https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // .figma/make/deploy-preview passes `--mode development` for cached-preview builds.
  const emitSourcemaps = mode === 'development'
  const env = loadEnv(mode, process.cwd(), '')

  return {
    base: process.env.GITHUB_PAGES === 'true'
      ? '/Arth-travels/'
      : process.env.FIGMA_PUBLIC_URL ? `${process.env.FIGMA_PUBLIC_URL}/` : '/',
    build: {
      sourcemap: emitSourcemaps ? 'inline' : false,
      minify: !emitSourcemaps,
    },
    plugins: [
react(),
      tailwindcss(),
      figmaSiteConfiguration(siteConfiguration, { supabaseUrl: env.VITE_SUPABASE_URL, publishableKey: env.VITE_SUPABASE_PUBLISHABLE_KEY }),
      figmaErrorOverlayReplay(),
      figmaReactRefreshBoundaryFallback(),
      figmaMakeKitPlugin({ storiesGlob: '/src/**/*.stories.{ts,tsx,js,jsx}' }),
      figmaLinkedPackageSourcemaps(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      host: process.env.FIGMA_DEV_SERVER_HOST || '0.0.0.0',
      port: parseInt(process.env.PORT || '8443'),
      strictPort: true,
      watch: {
        ignored: [
          '**/.figma/**',
],
      },
    },
    preview: {
      host: process.env.FIGMA_DEV_SERVER_HOST || '0.0.0.0',
      port: parseInt(process.env.PORT || '8443'),
    },
  }
})

type FigmaSiteConfiguration = {
  title?: string
  description?: string
  siteUrl?: string
  seoPages?: Array<{ path: string; language?: 'en' | 'mr'; indexable?: boolean; title: string; description: string; heading?: string; intro?: string }>
  language?: string
  robots?: {
    index?: boolean
  }
  icons?: {
    icon?: string
  }
  openGraph?: {
    image?: string
  }
  analytics?: {
    googleAnalyticsId?: string
  }
  customScripts?: {
    headStart?: string
    headEnd?: string
    bodyStart?: string
    bodyEnd?: string
  }
  accessibility?: {
    addBypassLinks?: boolean
  }
}

/** Applies /.figma/make/site.json to the generated document shell. */
function figmaSiteConfiguration(config: FigmaSiteConfiguration, database: { supabaseUrl?: string; publishableKey?: string } = {}): Plugin {
  function sanitizeHtmlValue(value: string | undefined): string {
    return value?.replace(/[^a-zA-Z0-9_-]/g, '') || ''
  }
  function escapeHtmlText(value: string): string {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  }
  function replaceHtmlCommentSlot(html: string, slotName: string, content: string): string {
    return html.replace(`<!-- ${slotName} -->`, content)
  }

  const title = config.title ?? "Figma Make App"
  const description = config.description ?? ''
  // Imported HTML keeps its own favicon; new Makes default to the Make product icon.
  const favicon = config.icons?.icon ?? '/favicon.svg'
  const socialImage = config.openGraph?.image ?? ''
  const language = sanitizeHtmlValue(config.language) || 'en'
  const googleAnalyticsId = sanitizeHtmlValue(config.analytics?.googleAnalyticsId)
  const headStart = config.customScripts?.headStart ?? ''
  const headEnd = config.customScripts?.headEnd ?? ''
  const bodyStart = config.customScripts?.bodyStart ?? ''
  const bodyEnd = config.customScripts?.bodyEnd ?? ''
  const robotsTxt = config.robots?.index === false ? 'User-agent: *\nDisallow: /\n' : ''

  return {
    name: 'figma-site-configuration',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!robotsTxt || req.url?.split('?')[0] !== '/robots.txt') return next()

        res.setHeader('Content-Type', 'text/plain; charset=utf-8')
        res.end(robotsTxt)
      })
    },
    generateBundle(_options, bundle) {
      if (robotsTxt) {
        this.emitFile({
          type: 'asset',
          fileName: 'robots.txt',
          source: robotsTxt,
        })
      }

    },
    async writeBundle(outputOptions) {
      const outputDir = path.resolve(outputOptions.dir ?? path.resolve(__dirname, 'dist'))
      const htmlPath = path.join(outputDir, 'index.html')
      if (!fs.existsSync(htmlPath)) return
      const html = fs.readFileSync(htmlPath, 'utf8')
      const siteUrl = (config.siteUrl ?? 'https://www.arthtravels.com/').replace(/\/?$/, '/')
      const escapeAttribute = (value: string) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')
      const setMetaContent = (document: string, selector: RegExp, value: string) => document.replace(selector, (_match, prefix: string) => `${prefix}${escapeAttribute(value)}\">`)
      const pages = config.seoPages ?? []
      const escapeText = (value: string) => escapeAttribute(value).replace(/>/g, '&gt;')
      const getPageUrl = (slug: string) => new URL(slug ? `${slug}/` : '/', siteUrl).toString()
      const normalizedPath = (slug: string) => slug.replace(/^mr\/?/i, '').replace(/^\/+|\/+$/g, '')
      const pageFallback = (page: (typeof pages)[number]) => {
        if (!page.heading || !page.intro) return ''
        const mr = page.language === 'mr'
        const prefix = mr ? '/mr' : ''
        const nav = mr
          ? [['मुख्यपृष्ठ', '/mr/'], ['सहल', '/mr/destinations/'], ['आमच्याबद्दल', '/mr/about/'], ['संपर्क', '/mr/contact/'], ['आठवणी', '/mr/memories/']]
          : [['Home', '/'], ['Destinations', '/destinations/'], ['About us', '/about/'], ['Contact', '/contact/'], ['Travel memories', '/memories/']]
        const pageName = normalizedPath(page.path)
        const tourList = [
          ['andaman', 'Andaman Island Tour', 'अंदमान बेट सहल', '/assets/Domestic/thumbnails/andaman-island.png'],
          ['kerala-rameshwaram-madurai', 'Kerala · Rameshwaram · Madurai', 'केरळ · रामेश्वरम · मदुराई', '/assets/Domestic/thumbnails/kerala-rameshwaram-madurai.png'],
          ['dubai', 'Dubai · 4 Nights / 5 Days', 'दुबई · ४ रात्री / ५ दिवस', '/assets/International/thumbnails/dubai.jpg'],
          ['vietnam', 'Vietnam · 6 Nights / 7 Days', 'व्हिएतनाम · ६ रात्री / ७ दिवस', '/assets/International/thumbnails/vietnam.jpg'],
          ['singapore-malaysia-short', 'Singapore · Malaysia · 5 Nights / 6 Days', 'सिंगापूर · मलेशिया · ५ रात्री / ६ दिवस', '/assets/International/thumbnails/singapore-malaysia.jpg'],
          ['kashi-prayagraj-ayodhya', 'Kashi · Prayagraj · Ayodhya', 'काशी · प्रयागराज · अयोध्या', '/assets/Pilgrimage/thumbnails/varanasi-ghats.png'],
        ]
        const cardList = (items: typeof tourList) => `<ul>${items.map(([slug, en, mrName, image]) => `<li><a href="${prefix}/tours/${slug}/"><img src="${image}" alt="${escapeText(mr ? mrName : en)}" width="240" height="140" loading="lazy" /><span>${escapeText(mr ? mrName : en)}</span></a></li>`).join('')}</ul>`
        const contact = `<p><a href="tel:+919822176664">${mr ? 'फोन करा: +९१ ९८२२१ ७६६६४' : 'Call our travel team: +91 98221 76664'}</a> · <a href="https://wa.me/919822176664">WhatsApp ${mr ? 'वर संदेश पाठवा' : 'enquiry'}</a></p>`
        const image = (src: string, alt: string) => `<img src="${src}" alt="${escapeText(alt)}" width="960" height="540" loading="lazy" />`
        let content = ''
        if (pageName === '' || pageName === 'mr') {
          content = `<section><h2>${mr ? 'प्रत्येक प्रवाशासाठी सहली' : 'Tours for every kind of traveller'}</h2><p>${mr ? 'भारतातील देशांतर्गत सहली, परदेशातील पॅकेज आणि तीर्थयात्रा पाहा. प्रत्येक सहलीचा तपशील आणि उपलब्ध प्रवास कार्यक्रम स्वतंत्र पृष्ठावर वाचा.' : 'Browse domestic journeys in India, international packages and pilgrimage routes. Each tour has its own page with available details and itinerary.'}</p>${cardList(tourList.slice(0, 4))}<p><a href="${prefix}/destinations/">${mr ? 'सर्व पर्यटनस्थळे पाहा' : 'Browse all destinations'}</a></p></section>`
        } else if (pageName.endsWith('destinations')) {
          content = `<section><h2>${mr ? 'लोकप्रिय सहली आणि प्रवास कार्यक्रम' : 'Popular tours and itineraries'}</h2><p>${mr ? 'प्रत्येक सहलीचे स्वतःचे पृष्ठ उघडून ठिकाणांची माहिती, उपलब्ध दिवसनिहाय कार्यक्रम आणि चौकशीचे पर्याय पाहा.' : 'Open an individual tour page to read its destination details, available day-by-day itinerary and enquiry options.'}</p>${cardList(tourList)}</section><section><h2>${mr ? 'सहलीचे प्रकार' : 'Ways to travel'}</h2><p>${mr ? 'देशांतर्गत, आंतरराष्ट्रीय, तीर्थयात्रा आणि MICE सहलींसाठी Arth Travels शी बोला.' : 'Ask Arth Travels about domestic, international, pilgrimage and MICE travel.'}</p>${contact}</section>`
        } else if (pageName.endsWith('about')) {
          const points = mr ? [['अंदमान', 'सेल्युलर जेलमध्ये वीर सावरकर आणि भारतीय स्वातंत्र्यलढ्याचा इतिहास जाणून घ्या.'], ['आग्रा', 'ताजमहालासोबत आग्रा किल्ला आणि मुघलकालीन इतिहास पाहा.'], ['दिल्ली', 'लाल किल्ला आणि कुतुबमिनारमधून राजधानीचे ऐतिहासिक कालखंड समजून घ्या.'], ['काशी', 'वाराणसीच्या ऐतिहासिक घाटांमधील जिवंत वारसा जाणून घ्या.']] : [['Andaman', 'At Cellular Jail, learn about Veer Savarkar and India’s freedom struggle.'], ['Agra', 'Explore Agra Fort and Mughal history alongside the Taj Mahal.'], ['Delhi', 'Trace the history of the capital at the Red Fort and Qutub Minar.'], ['Kashi', 'Discover the living heritage of Varanasi’s historic ghats.']]
          content = `<section><h2>${mr ? 'प्रवासासोबत इतिहास आणि वारसा' : 'History and heritage alongside the journey'}</h2><p>${mr ? 'प्रेक्षणीय स्थळे पाहण्यासोबत, प्रत्येक ठिकाणामागील इतिहास, लोक आणि घटना समजून घेण्यासाठीही वेळ राखतो.' : 'Alongside the landmarks, we make time for the history, people and events that give each place its meaning.'}</p><ul>${points.map(([place, detail]) => `<li><strong>${escapeText(place)}:</strong> ${escapeText(detail)}</li>`).join('')}</ul>${image('/assets/founder%20photos/3.jpg', mr ? 'Arth Travels संस्थापक Anand Dave' : 'Anand Dave, founder of Arth Travels')}<p><a href="${prefix}/destinations/">${mr ? 'सहलींचे पर्याय पाहा' : 'Explore available tours'}</a></p></section>`
        } else if (pageName.endsWith('contact')) {
          content = `<section><h2>${mr ? 'सहलीची चौकशी करा' : 'Plan a trip with our team'}</h2><p>${mr ? 'तुमचे गंतव्य, प्रवासाच्या तारखा आणि प्रवाशांची संख्या तयार ठेवा. फोन किंवा WhatsApp वर आमच्याशी बोला.' : 'Share your destination, travel dates and group size with our team by phone or WhatsApp.'}</p>${contact}<p><a href="${prefix}/destinations/">${mr ? 'उपलब्ध सहली पाहा' : 'See available tours'}</a></p></section>`
        } else if (pageName.endsWith('memories')) {
          content = `<section><h2>${mr ? 'सहलींमधील क्षण' : 'Moments from our journeys'}</h2><p>${mr ? 'समुद्रकिनारे, ऐतिहासिक स्थळे आणि डोंगरवाटांवरील प्रवासाच्या आठवणी पाहा.' : 'Explore travel moments from coastlines, heritage landmarks and mountain trails.'}</p><video controls preload="none" playsinline poster="/assets/Domestic/thumbnails/andaman-island.png" aria-label="${mr ? 'अंदमान सहलीतील प्रवासाचा व्हिडिओ' : 'Travel video from an Andaman journey'}"><source src="/assets/Travel%20memories/1.mp4" type="video/mp4" /></video><p><a href="${prefix}/destinations/">${mr ? 'तुमची सहल आखा' : 'Plan a journey of your own'}</a></p></section>`
        }
        return `<main id="seo-fallback"><header><a href="${prefix || '/'}" aria-label="Arth Travels home">Arth Travels</a><nav aria-label="${mr ? 'मुख्य नेव्हिगेशन' : 'Main navigation'}">${nav.map(([label, href]) => `<a href="${href}">${escapeText(label)}</a>`).join(' ')}</nav></header><article><h1>${escapeText(page.heading)}</h1><p>${escapeText(page.intro)}</p><p><a href="${prefix}/destinations/">${mr ? 'सहल पाहा' : 'Explore tours'}</a> · <a href="${prefix}/contact/">${mr ? 'संपर्क साधा' : 'Contact us'}</a></p>${content}${pageName.endsWith('contact') ? contact : ''}</article><footer><a href="${prefix}/about/">${mr ? 'आमच्याबद्दल' : 'About Arth Travels'}</a> · <a href="${prefix}/contact/">${mr ? 'संपर्क' : 'Contact'}</a></footer></main>`
      }
      for (const page of pages) {
        const slug = page.path.replace(/^\/+|\/+$/g, '')
        if (!/^[a-z0-9/-]*$/i.test(slug)) continue
        const canonical = getPageUrl(slug)
        const language = page.language ?? 'en'
        let pageHtml = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtmlText(page.title)}</title>`)
        pageHtml = setMetaContent(pageHtml, /(<meta name="description" content=")[^"]*(">)/, page.description)
        pageHtml = setMetaContent(pageHtml, /(<meta property="og:title" content=")[^"]*(">)/, page.title)
        pageHtml = setMetaContent(pageHtml, /(<meta property="og:description" content=")[^"]*(">)/, page.description)
        pageHtml = pageHtml.replace(/(<link rel="canonical" href=")[^"]*("\s*\/>)/, `$1${canonical}$2`)
        pageHtml = pageHtml.replace(/(<meta property="og:url" content=")[^"]*("\s*\/?>)/, `$1${canonical}$2`)
        pageHtml = pageHtml.replace(/<html lang="[^"]*"/, `<html lang="${language}"`)
        pageHtml = pageHtml.replace(/<meta name="robots" content="noindex, nofollow"\s*\/?\s*>/gi, '')
        if (page.indexable === false) pageHtml = pageHtml.replace('</head>', '<meta name="robots" content="noindex, nofollow" /></head>')
        const translations = pages.filter(other => other.indexable !== false && normalizedPath(other.path) === normalizedPath(page.path))
        if (translations.length > 1) {
          const alternates = translations.map(other => `<link rel="alternate" hreflang="${other.language ?? 'en'}" href="${getPageUrl(other.path)}" />`).join('')
          const defaultUrl = getPageUrl(translations.find(other => other.language !== 'mr')?.path ?? '')
          pageHtml = pageHtml.replace('</head>', `${alternates}<link rel="alternate" hreflang="x-default" href="${defaultUrl}" /></head>`)
        }
        pageHtml = pageHtml.replace(/<div id="root"><\/div>/, `${pageFallback(page)}<div id="root"></div>`)
        pageHtml = pageHtml.replace(/href="assets\//g, 'href="/assets/')
        const pagePath = slug ? path.join(outputDir, slug, 'index.html') : htmlPath
        if (slug) fs.mkdirSync(path.dirname(pagePath), { recursive: true })
        fs.writeFileSync(pagePath, pageHtml)
      }

      const tripRows: Record<string, any>[] = []
      const appSourcePath = path.resolve(__dirname, 'src/App.tsx')
      if (fs.existsSync(appSourcePath)) {
        const appSource = fs.readFileSync(appSourcePath, 'utf8')
        for (const match of appSource.matchAll(/\{\s*id:'([^']+)'[^}]*\}/g)) {
          const objectText = match[0]
          const field = (name: string) => objectText.match(new RegExp(`${name}:'([^']*)'`))?.[1] || ''
          const id = match[1]
          tripRows.push({ id, slug: id, name_en: field('en'), name_mr: field('mr'), description_en: '', description_mr: '', itinerary_en: [], itinerary_mr: [], thumbnail_path: '', itinerary_en_path: field('english'), itinerary_mr_path: field('marathi'), published: true })
        }
      }
      if (database.supabaseUrl && database.publishableKey) {
        try {
          const response = await fetch(`${database.supabaseUrl.replace(/\/$/, '')}/rest/v1/trips?select=*&published=eq.true&order=sort_order.asc`, { headers: { apikey: database.publishableKey } })
          if (!response.ok) throw new Error(`Supabase returned HTTP ${response.status}`)
          const managedRows = await response.json() as Record<string, any>[]
          const managedIds = new Set(managedRows.map(row => row.id))
          for (let index = tripRows.length - 1; index >= 0; index--) if (managedIds.has(tripRows[index].id)) tripRows.splice(index, 1)
          tripRows.push(...managedRows)
        } catch (error) {
          console.warn('Could not fetch tour details from Supabase during build. Static tour shells will still be generated; add the Supabase build environment variables to Vercel to include saved admin content.', error)
        }
      }
      const validSlug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
      const tripRowsUnique = new Map<string, Record<string, any>>()
      for (const trip of tripRows) {
        const slug = String(trip.slug || trip.id || '').toLowerCase()
        if (trip.published !== false && validSlug.test(slug) && trip.name_en) tripRowsUnique.set(slug, { ...trip, slug })
      }
      for (const trip of tripRowsUnique.values()) {
        const englishUrl = getPageUrl(`tours/${trip.slug}`)
        const marathiUrl = getPageUrl(`mr/tours/${trip.slug}`)
        const thumbnail = trip.thumbnail_path?.startsWith('http') ? trip.thumbnail_path : trip.thumbnail_path ? `${siteUrl}storage/v1/object/public/trip-media/${String(trip.thumbnail_path).split('/').map(encodeURIComponent).join('/')}` : ''
        const poster = (trip.itinerary_en_path || '').startsWith('http') ? trip.itinerary_en_path : trip.itinerary_en_path ? `${siteUrl}assets/${trip.itinerary_en_path}` : ''
        const marathiPoster = (trip.itinerary_mr_path || '').startsWith('http') ? trip.itinerary_mr_path : trip.itinerary_mr_path ? `${siteUrl}assets/${trip.itinerary_mr_path}` : ''
        const text = (value: unknown) => escapeText(String(value || ''))
        const jsonDays = (value: unknown) => Array.isArray(value) ? value as { day?: number; title?: string; description?: string }[] : []
        const renderTrip = (mr: boolean) => {
          const name = mr ? (trip.name_mr || trip.name_en) : trip.name_en
          const summary = mr ? (trip.description_mr || `Arth Travels सोबत ${name} सहलीची ठिकाणे, वैशिष्ट्ये आणि उपलब्ध प्रवास कार्यक्रम जाणून घ्या.`) : (trip.description_en || `Explore the highlights of ${name} with Arth Travels. View tour information and contact our team to plan your journey.`)
          const savedDays = jsonDays(mr ? trip.itinerary_mr : trip.itinerary_en)
          const days = savedDays.length ? savedDays : (posterItineraries[trip.slug]?.[mr ? 'mr' : 'en'] || posterDays(trip.slug, mr ? 'mr' : 'en'))
          const dayList = days.length ? `<ol>${days.map((day, i) => `<li><strong>${mr ? 'दिवस' : 'Day'} ${Number(day.day) || i + 1}: ${text(day.title)}</strong><p>${text(day.description)}</p></li>`).join('')}</ol>` : ''
          const media = mr ? (marathiPoster || poster) : (poster || marathiPoster)
          const langPrefix = mr ? '/mr' : ''
          return `<main id="seo-fallback"><header><a href="${langPrefix || '/'}">${mr ? 'Arth Travels मुख्यपृष्ठ' : 'Arth Travels home'}</a> · <a href="${langPrefix}/destinations/">${mr ? 'सर्व सहली' : 'All tours'}</a> · <a href="${langPrefix}/about/">${mr ? 'आमच्याबद्दल' : 'About us'}</a></header><article>${thumbnail ? `<img src="${text(thumbnail)}" alt="${text(name)}${mr ? ' पर्यटनस्थळाचे छायाचित्र' : ' destination photograph'}" width="960" height="540" />` : ''}<h1>${text(name)}${mr ? ' सहल' : ' Tour Package'}</h1><p>${text(summary)}</p>${dayList}${media ? `<h2>${mr ? 'संपूर्ण प्रवास कार्यक्रम' : 'Complete itinerary'}</h2><img src="${text(media)}" alt="${text(name)} ${mr ? 'प्रवास कार्यक्रमाचा पोस्टर' : 'day-by-day itinerary poster'}" loading="lazy" />` : ''}<p><a href="${langPrefix}/contact/">${mr ? 'सहलीबद्दल विचारा' : 'Enquire about this tour'}</a></p><p><a href="tel:+919822176664">${mr ? 'फोन करा: +91 98221 76664' : 'Call our travel team: +91 98221 76664'}</a> · <a href="https://wa.me/919822176664">WhatsApp</a></p></article><footer><a href="${langPrefix}/destinations/">${mr ? 'सर्व सहली पाहा' : 'Explore all tours'}</a></footer></main>`
        }
        for (const mr of [false, true]) {
          const pagePath = mr ? `mr/tours/${trip.slug}` : `tours/${trip.slug}`
          const pageUrl = mr ? marathiUrl : englishUrl
          const name = mr ? (trip.name_mr || trip.name_en) : trip.name_en
          const description = mr ? (trip.description_mr || `${name} सहलीची ठिकाणे, प्रवास कार्यक्रम आणि माहिती Arth Travels सोबत पाहा.`) : (trip.description_en || `Explore ${name} tour highlights, itinerary and trip details with Arth Travels.`)
          const shortTitle = `${name} | Arth Travels`.length > 60 && trip.slug === 'three-sisters'
            ? (mr ? 'तीन भगिनी: ईशान्य भारत | Arth Travels' : 'Northeast India Tours | Arth Travels')
            : `${name} | Arth Travels`
          let pageHtml = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtmlText(shortTitle)}</title>`)
          pageHtml = setMetaContent(pageHtml, /(<meta name="description" content=")[^"]*(">)/, description)
          pageHtml = setMetaContent(pageHtml, /(<meta property="og:title" content=")[^"]*(">)/, shortTitle)
          pageHtml = setMetaContent(pageHtml, /(<meta property="og:description" content=")[^"]*(">)/, description)
          pageHtml = pageHtml.replace(/(<link rel="canonical" href=")[^"]*("\s*\/>)/, `$1${pageUrl}$2`)
          pageHtml = pageHtml.replace(/(<meta property="og:url" content=")[^"]*("\s*\/>?)/, `$1${pageUrl}$2`)
          pageHtml = pageHtml.replace(/<html lang="[^"]*"/, `<html lang="${mr ? 'mr' : 'en'}"`)
          const tourSchema = JSON.stringify({ '@context': 'https://schema.org', '@type': 'TouristTrip', name, description, url: pageUrl, ...(thumbnail ? { image: thumbnail } : {}), provider: { '@type': 'TravelAgency', name: 'Arth Travels', url: siteUrl } }).replace(/</g, '\\u003c')
          pageHtml = pageHtml.replace('</head>', `<link rel="alternate" hreflang="en" href="${englishUrl}" /><link rel="alternate" hreflang="mr" href="${marathiUrl}" /><link rel="alternate" hreflang="x-default" href="${englishUrl}" /><script type="application/ld+json">${tourSchema}</script></head>`)
          pageHtml = pageHtml.replace(/<div id="root"><\/div>/, `${renderTrip(mr)}<div id="root"></div>`)
          pageHtml = pageHtml.replace(/href="assets\//g, 'href="/assets/')
          const absolutePath = path.join(outputDir, pagePath, 'index.html')
          fs.mkdirSync(path.dirname(absolutePath), { recursive: true })
          fs.writeFileSync(absolutePath, pageHtml)
        }
      }
      // Include the complete published tour directory and language links in
      // the initial HTML, including pages whose React navigation needs JS.
      for (const mr of [false, true]) {
        const prefix = mr ? '/mr' : ''
        const tourLinks = [...tripRowsUnique.values()].map(trip => {
          const label = mr ? (trip.name_mr || trip.name_en) : trip.name_en
          return `<li><a href="${prefix}/tours/${trip.slug}/">${escapeText(String(label))}</a></li>`
        }).join('')
        const directory = `<nav aria-label="${mr ? 'सर्व सहली' : 'All tour packages'}"><h2>${mr ? 'सर्व सहली' : 'All tour packages'}</h2><ul>${tourLinks}</ul></nav>`
        const routePaths = [
          ...pages.filter(page => page.indexable !== false && (page.language === 'mr') === mr).map(page => page.path),
          ...[...tripRowsUnique.keys()].map(slug => `${mr ? 'mr/' : ''}tours/${slug}`),
        ]
        for (const route of routePaths) {
          const file = path.join(outputDir, route, 'index.html')
          if (!fs.existsSync(file)) continue
          const document = fs.readFileSync(file, 'utf8')
          const isHome = route === '' || route === 'mr'
          const isDirectory = route === 'destinations' || route === 'mr/destinations'
          const englishRoute = route.replace(/^mr\/?/, '').replace(/^\/+|\/+$/g, '')
          const englishHref = englishRoute ? `/${englishRoute}/` : '/'
          const marathiHref = englishRoute ? `/mr/${englishRoute}/` : '/mr/'
          const languageLinks = `<nav aria-label="Language"><a href="${englishHref}" lang="en" hreflang="en">English</a> · <a href="${marathiHref}" lang="mr" hreflang="mr">मराठी</a></nav>`
          const extra = `${languageLinks}${isHome || isDirectory ? directory : ''}`
          fs.writeFileSync(file, document.replace('</main>', `${extra}</main>`))
        }
      }
      const sitemapGroups = new Map<string, { en?: string; mr?: string }>()
      for (const page of pages.filter(item => item.indexable !== false)) {
        const key = normalizedPath(page.path)
        const pair = sitemapGroups.get(key) || {}
        pair[page.language === 'mr' ? 'mr' : 'en'] = getPageUrl(page.path)
        sitemapGroups.set(key, pair)
      }
      for (const trip of tripRowsUnique.values()) sitemapGroups.set(`tours/${trip.slug}`, { en: getPageUrl(`tours/${trip.slug}`), mr: getPageUrl(`mr/tours/${trip.slug}`) })
      const sitemap = [...sitemapGroups.values()].flatMap(pair => [pair.en, pair.mr].filter((url): url is string => Boolean(url)).map(url => {
        const alternates = `${pair.en ? `<xhtml:link rel="alternate" hreflang="en" href="${escapeText(pair.en)}" />` : ''}${pair.mr ? `<xhtml:link rel="alternate" hreflang="mr" href="${escapeText(pair.mr)}" />` : ''}${pair.en ? `<xhtml:link rel="alternate" hreflang="x-default" href="${escapeText(pair.en)}" />` : ''}`
        return `<url><loc>${escapeText(url)}</loc>${alternates}</url>`
      }))
      fs.writeFileSync(path.join(outputDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${sitemap.join('')}</urlset>`)
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        let result = html
        result = replaceHtmlCommentSlot(result, 'figma:lang', language)
        result = replaceHtmlCommentSlot(result, 'figma:title', escapeHtmlText(title))
        result = replaceHtmlCommentSlot(result, 'figma:head-start', headStart)
        result = replaceHtmlCommentSlot(result, 'figma:head-end', headEnd)
        result = replaceHtmlCommentSlot(result, 'figma:body-start', bodyStart)
        result = replaceHtmlCommentSlot(result, 'figma:body-end', bodyEnd)

        const tags: HtmlTagDescriptor[] = []
        if (description) {
          tags.push({ tag: 'meta', attrs: { name: 'description', content: description }, injectTo: 'head' })
        }
        if (config.robots?.index === false) {
          tags.push({ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' }, injectTo: 'head' })
        }
        if (favicon) {
          tags.push({ tag: 'link', attrs: { rel: 'icon', href: favicon }, injectTo: 'head' })
        }
        if (title) {
          tags.push({ tag: 'meta', attrs: { property: 'og:title', content: title }, injectTo: 'head' })
        }
        if (description) {
          tags.push({ tag: 'meta', attrs: { property: 'og:description', content: description }, injectTo: 'head' })
        }
        if (socialImage) {
          tags.push(
            { tag: 'meta', attrs: { property: 'og:image', content: socialImage }, injectTo: 'head' },
            { tag: 'meta', attrs: { name: 'twitter:image', content: socialImage }, injectTo: 'head' },
          )
        }

        if (googleAnalyticsId) {
          tags.push(
            {
              tag: 'script',
              attrs: {
                async: true,
                src: `https://www.googletagmanager.com/gtag/js?id=${googleAnalyticsId}`,
              },
              injectTo: 'head',
            },
            {
              tag: 'script',
              children: `
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', ${JSON.stringify(googleAnalyticsId)});
`,
              injectTo: 'head',
            },
          )
        }

        if (config.accessibility?.addBypassLinks) {
          tags.push(
            {
              tag: 'style',
              children: `
  .figma-bypass-link {
    position: fixed;
    top: 8px;
    left: 8px;
    z-index: 2147483647;
    transform: translateY(-150%);
    border-radius: 6px;
    background: #111827;
    color: #fff;
    padding: 8px 12px;
    font: 600 14px/1.2 system-ui, sans-serif;
    text-decoration: none;
  }
  .figma-bypass-link:focus {
    transform: translateY(0);
  }
`,
              injectTo: 'head',
            },
            {
              tag: 'a',
              attrs: { class: 'figma-bypass-link', href: '#root' },
              children: 'Skip to content',
              injectTo: 'body-prepend',
            },
          )
        }

        return {
          html: result,
          tags,
        }
      },
    },
  }
}

/**
 * Replay the most recent build error to clients that connect after
 * it was first broadcast. Vite buffers an error payload only while
 * no clients are connected and clears the buffer on the first
 * reconnect (see `bufferedMessage` in `createWebSocketServer`), so
 * if the preview iframe reloads after Vite already delivered an
 * error to a live socket, the new socket misses the payload and
 * the overlay stays hidden even though the build is still broken.
 * We intercept `ws.send` to remember the latest error and replay
 * it on every new connection; the cache clears on a successful
 * `update` or `full-reload` so a stale overlay can't survive a
 * fixed build.
 */
function figmaErrorOverlayReplay(): Plugin {
  return {
    name: 'figma-error-overlay-replay',
    apply: 'serve',
    configureServer(server) {
      let lastError: object | null = null

      const origSend = server.ws.send.bind(server.ws) as (...args: any[]) => void
      server.ws.send = ((...args: any[]) => {
        const payload = args[0]
        if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
          const type = (payload as { type?: string }).type
          if (type === 'error') {
            lastError = payload as object
          } else if (type === 'update' || type === 'full-reload') {
            lastError = null
          }
        }
        return origSend(...args)
      }) as typeof server.ws.send

      server.ws.on('connection', (socket) => {
        if (lastError !== null) {
          socket.send(JSON.stringify(lastError))
        }
      })
    },
  }
}

/**
 * Reload when a module that previously defined a React Refresh boundary stops
 * defining one. This happens when an agent moves a component into a new file
 * and replaces the old module with a re-export:
 *
 *   export { default } from './app/App'
 *
 * Vite otherwise accepts the update using the previous module's HMR boundary,
 * but the re-export-only transform no longer registers a replacement for the
 * mounted component family. React reports a successful refresh while leaving
 * the old tree mounted until the page is reloaded.
 */
function figmaReactRefreshBoundaryFallback(): Plugin {
  type ModuleNode = import('vite').ModuleNode
  const hadRefreshBoundary = new Map<string, boolean>()
  const lostRefreshBoundaries = new Set<string>()
  let sendFullReload: (() => void) | null = null

  return {
    name: 'figma-react-refresh-boundary-fallback',
    apply: 'serve',
    enforce: 'post',
    configureServer(server) {
      sendFullReload = () => server.ws.send({ type: 'full-reload', path: '*' })
    },
    handleHotUpdate({ modules, server, timestamp }) {
      if (lostRefreshBoundaries.size === 0) return

      const visited = new Set<ModuleNode>()
      const pending = [...modules]
      while (pending.length > 0) {
        const current = pending.pop()
        if (!current || visited.has(current)) continue
        visited.add(current)

        const moduleId = current.id?.split('?')[0]
        if (moduleId && lostRefreshBoundaries.has(moduleId)) {
          const invalidated = new Set<ModuleNode>()
          for (const updatedModule of modules) {
            server.moduleGraph.invalidateModule(updatedModule, invalidated, timestamp, true)
          }
          sendFullReload?.()
          return []
        }

        pending.push(...current.importers)
      }
    },
    transform(code, id) {
      if (!/\.[jt]sx?(?:\?|$)/.test(id) || id.includes('/node_modules/')) return null

      const moduleId = id.split('?')[0] ?? id
      const hasRefreshBoundary = code.includes('registerExportsForReactRefresh')
      const previousHadRefreshBoundary = hadRefreshBoundary.get(moduleId)
      hadRefreshBoundary.set(moduleId, hasRefreshBoundary)

      if (hasRefreshBoundary) lostRefreshBoundaries.delete(moduleId)
      if (previousHadRefreshBoundary && !hasRefreshBoundary) {
        lostRefreshBoundaries.add(moduleId)
        queueMicrotask(() => sendFullReload?.())
      }

      return null
    },
  }
}

/**
 * Serves a blank render-target page at /.figma/make/kit.html that
 * the Figma preview script drives directly. The page exposes a
 * registry of every file matching `storiesGlob` on
 * window.__FIGMA__.stories so the design surface can dynamically
 * import + mount each entry into its own grid view.
 *
 * Dev-only: `apply: 'serve'` gates the plugin to `vite dev`. Prod
 * builds (`vite build`) skip it entirely so the route doesn't leak
 * into shipped bundles.
 */
function figmaMakeKitPlugin(options: { storiesGlob: string | string[] }): Plugin {
  const storiesGlob = Array.isArray(options.storiesGlob) ? options.storiesGlob : [options.storiesGlob]
  const ROUTE = '/.figma/make/kit.html'
  const VIRTUAL_ID = 'virtual:figma-stories'
  const RESOLVED_ID = '\0' + VIRTUAL_ID
  const STORIES_MODULE = `export const stories = import.meta.glob(${JSON.stringify(storiesGlob)})`
  const HTML_BOOTSTRAP = `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body>
<div id="figma-make-kit-root"></div>
<script type="module">
  import { stories } from 'virtual:figma-stories'
  window.__FIGMA__ = Object.assign(window.__FIGMA__ ?? {}, { stories })
  window.dispatchEvent(new CustomEvent('figma.ready'))
</script>
</body>
</html>`

  return {
    name: 'figma-make-kit',
    apply: 'serve',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID
      return null
    },
    load(id) {
      if (id !== RESOLVED_ID) return null
      return STORIES_MODULE
    },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url || ''
        if (url.split('?')[0] !== ROUTE) return next()

        try {
          res.setHeader('Content-Type', 'text/html')
          res.end(await server.transformIndexHtml(url, HTML_BOOTSTRAP))
        } catch (err) {
          next(err as Error)
        }
      })
    },
  }
}

/**
 * Reports the sources of dependencies linked from outside node_modules (pnpm
 * or npm workspaces, `file:`, `link:`) under `node_modules/<name>/`, the way
 * installed packages appear in sourcemaps. Vite otherwise reports their real
 * path, such as `libraries/<name>/`.
 */
function figmaLinkedPackageSourcemaps(): Plugin {
  const packageJson = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'package.json'), 'utf8'))
  const linkedPackages = Object.keys({ ...packageJson.dependencies, ...packageJson.devDependencies }).flatMap((name) => {
    const installedDir = path.resolve(__dirname, 'node_modules', name)
    try {
      const realDir = fs.realpathSync(installedDir)
      return realDir.split(path.sep).includes('node_modules') ? [] : [{ installedDir, realDir }]
    } catch {
      return []
    }
  })
  const sourceMappingUrl = /\/\/# sourceMappingURL=(\S+)\s*$/

  function installedPath(file: string) {
    const linked = linkedPackages.find(({ realDir }) => file.startsWith(realDir + path.sep))
    return linked && path.join(linked.installedDir, path.relative(linked.realDir, file))
  }
  function readSourceMap(file: string, code: string) {
    const url = sourceMappingUrl.exec(code)?.[1]
    try {
      if (url?.startsWith('data:')) {
        return { map: JSON.parse(Buffer.from(url.split(',')[1], 'base64').toString()), mapDir: path.dirname(file) }
      }
      if (url) {
        const mapFile = path.resolve(path.dirname(file), url)
        return { map: JSON.parse(fs.readFileSync(mapFile, 'utf8')), mapDir: path.dirname(mapFile) }
      }
    } catch {}
    // Without a usable input map, map every line to itself.
    const mappings = code.split('\n').map((_, i) => (i ? 'AACA' : 'AAAA'))
    const map = { version: 3, sources: [file], sourcesContent: [code], names: [], mappings: mappings.join(';') }
    return { map, mapDir: path.dirname(file) }
  }

  return {
    name: 'figma-linked-package-sourcemaps',
    enforce: 'pre',
    load(id) {
      // Leave queried imports such as ?raw and ?url to Vite's own loaders.
      if (id.includes('?') || !/\.[cm]?[jt]sx?$/.test(id) || !installedPath(id)) return null

      const code = fs.readFileSync(id, 'utf8')
      const { map, mapDir } = readSourceMap(id, code)
      const sourceRoot = path.resolve(mapDir, map.sourceRoot ?? '')
      map.sources = map.sources.map((source: string) => {
        const original = path.resolve(sourceRoot, source)
        return installedPath(original) ?? original
      })
      delete map.sourceRoot
      return { code: code.replace(sourceMappingUrl, ''), map }
    },
  }
}
