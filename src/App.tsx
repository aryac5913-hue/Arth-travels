import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react'
import AdminDashboard, { createAdminSeed } from './AdminDashboard'
import { defaultAbout, type AboutContent, type AboutSection } from './lib/about'
import { posterItineraries } from './lib/poster-itineraries'
import { posterDays } from './lib/tour-days'
import {
  fetchAboutContent,
  fetchAboutSections,
  fetchMemories,
  fetchPublishedTrips,
  getPublicFile,
  supabaseReady,
  type ManagedMemory,
  type ManagedTrip,
  type TripCategory,
} from './lib/supabase'


type Language = 'en' | 'mr'
type Page = 'home' | 'destinations' | 'about' | 'contact' | 'memories' | 'admin' | 'trip'

const COMPANY = { phoneDisplay: '+91 98221 76664', phone: '+919822176664', whatsapp: '919822176664' }
const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${encodeURI(path.replace(/^\/+/, ''))}`
const BrandingContext = createContext(defaultAbout.branding)
const LanguageContext = createContext<Language>('en')

function getRouteLanguage(): Language {
  const route = import.meta.env.BASE_URL.startsWith('/Arth-travels/') || window.location.hash.startsWith('#/')
    ? window.location.hash.replace(/^#\/?/, '')
    : window.location.pathname.replace(import.meta.env.BASE_URL, '')
  return route.split('/').filter(Boolean)[0] === 'mr' ? 'mr' : 'en'
}

function getRouteHref(page: Page, language: Language, tripSlug?: string) {
  const githubBase = import.meta.env.BASE_URL.startsWith('/Arth-travels/')
  const route = `${language === 'mr' ? 'mr/' : ''}${page === 'home' ? '' : page === 'trip' ? `tours/${tripSlug || ''}` : `${page}`}`
  if (githubBase) return `${import.meta.env.BASE_URL}#/${route}`
  return route ? `/${route.replace(/\/$/, '')}/` : '/'
}

const img = {
  hero: 'https://images.unsplash.com/photo-1506461883276-594a12b11cf3?auto=format&fit=crop&w=1800&q=88',
  kerala: 'https://images.unsplash.com/photo-1661174607003-d9d36388c916?auto=format&fit=crop&w=900&q=84',
  rajasthan: 'https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=900&q=84',
  india: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=900&q=84',
  desert: 'https://images.unsplash.com/photo-1616693139578-f1c17deb0d4f?auto=format&fit=crop&w=900&q=84',
  backwater: 'https://images.unsplash.com/photo-1633145284780-c8fda4f11464?auto=format&fit=crop&w=900&q=84',
  bali: 'https://images.unsplash.com/photo-1604999333679-b86d54738315?auto=format&fit=crop&w=900&q=84',
  coast: 'https://images.unsplash.com/photo-1573790387438-4da905039392?auto=format&fit=crop&w=900&q=84',
  temple: 'https://images.unsplash.com/photo-1544644181-1484b3fdfc62?auto=format&fit=crop&w=900&q=84',
  airport: 'https://images.unsplash.com/photo-1503365194569-df4e1d04cec1?auto=format&fit=crop&w=900&q=84',
  terminal: 'https://images.unsplash.com/photo-1532968899863-5b52ef155913?auto=format&fit=crop&w=900&q=84',
  team: 'https://images.unsplash.com/photo-1564632302816-7209ba3d415d?auto=format&fit=crop&w=900&q=84',
  friends: 'https://images.unsplash.com/photo-1590767602124-234d1714ed92?auto=format&fit=crop&w=1200&q=84',
  roadtrip: 'https://images.unsplash.com/photo-1517214179493-097cafdee65f?auto=format&fit=crop&w=900&q=84',
  beach: 'https://images.unsplash.com/photo-1562960032-108a6c6c4896?auto=format&fit=crop&w=900&q=84',
}

const content = {
  en: {
    nav: ['Home', 'Destinations', 'About Us', 'Contact Us'],
    menu: 'Open menu', close: 'Close menu',
    eyebrow: 'Thoughtful journeys, beautifully planned',
    heroTitle: 'Your Journey, Our Passion.',
    heroText: 'We turn the places on your wish list into journeys you will always remember—planned with care, warmth, and local insight.',
    explore: 'Explore destinations', memoriesLink: 'View travel memories', planTrip: 'Plan a trip',
    introKicker: 'Welcome to Arth Travels', introTitle: 'Thoughtful travel, made simple.',
    introText: 'Tell us what you want to experience. We’ll shape the journey around you, from the first idea to the final stop.',
    videoKicker: 'Travel moments', videoTitle: 'Joy looks good from here.',
    videoText: 'A few moments from our journeys. Explore more in Travel Memories.',
    playWithSound: 'Play with sound',
    travelMemory: 'Travel memory', videoCollection: 'Travel memories videos',
    sampleVideo: 'Sample travel video', preview: 'Preview',
    destinationsKicker: 'Find your next place', destinationsTitle: 'Journeys for every kind of traveller.',
    destinationsText: 'Choose a travel style below to explore itineraries and destinations.',
    domestic: 'Domestic Travel', domesticText: 'Explore every destination in our supplied domestic itinerary collection. Open a poster to view the complete day-by-day plan.',
    international: 'International Travel', internationalText: 'Explore 11 international tour plans, from Thailand and Bhutan to Southeast Asia and Sri Lanka. Choose a destination photo, then open its itinerary; English and Marathi versions are shown where supplied.',
    corporate: 'MICE Travel', corporateText: 'MICE itineraries are coming soon. We are preparing tailored corporate travel experiences for your team—please check back shortly.', comingSoon: 'Coming soon',
    pilgrimage: 'Pilgrimage Tour', pilgrimageText: 'Explore Char Dham, Kashi–Prayagraj–Ayodhya, Gaya, and Chitrakoot routes from the supplied itineraries.',
    itinerary: 'Itinerary', viewItinerary: 'View itinerary', closeItinerary: 'Close itinerary', itineraryLanguage: 'Itinerary language', destinationPhoto: 'Destination photo', suppliedLanguageOnly: 'This itinerary is not available in the selected language; showing the available poster.', zoomIn: 'Zoom in', zoomOut: 'Zoom out', zoomReset: 'Fit poster',
    aboutKicker: 'Our story, since 5 January 2026', aboutTitle: 'Travel that takes you closer to the stories of a place.',
    aboutIntro: 'Arth Travels began on 5 January 2026. Since then, we have welcomed more than 2,000 people on family, couple, solo, group and corporate journeys.',
    founderKicker: 'Meet our founder', founderName: 'Anand Dave', founderRole: 'Founder, Arth Travels',
    founderBio: 'Since Arth Travels began on 5 January 2026, more than 2,000 travellers have joined our family, couple, solo, group and corporate journeys. Anand believes every trip can offer more than sightseeing—it can bring the stories of a place to life.',
    storyKicker: 'Go beyond the postcard', storyTitle: 'Every place has a story worth hearing.',
    storyText: 'We explore the landmarks and make time for the history, people and events that give each place its meaning.',
    historyPoints: [
      { place: 'Andaman', detail: 'At Cellular Jail, learn about Veer Savarkar and the history of India’s freedom struggle through Anand’s talk.' },
      { place: 'Agra', detail: 'Look beyond the Taj Mahal to discover the stories of Agra Fort and the Mughal era.' },
      { place: 'Delhi', detail: 'Explore the Red Fort and Qutub Minar to trace the many eras that shaped India’s capital.' },
      { place: 'Kashi', detail: 'Walk along Varanasi’s historic ghats and learn about the city’s living heritage.' },
      { place: 'Every destination', detail: 'Local heritage and context turn sightseeing into a richer travel experience.' },
    ],
    journeyKicker: 'Our journey so far', journeyTitle: '2,000+ people. Countless stories. One journey with Arth.',
    travellersValue: '2,000+', travellersLabel: 'Travellers', travellersCopy: 'Family, couple, solo and group journeys',
    monthsValue: '10', monthsLabel: 'Months', monthsCopy: 'Of creating memorable experiences',
    corporateValue: '5', corporateLabel: 'Corporate trips', corporateCopy: 'Building connections through travel',
    futureValue: '∞', futureLabel: 'More journeys ahead', futureCopy: 'And countless memories yet to create',
    contactKicker: 'Let’s talk travel', contactTitle: 'Your next journey can start with a conversation.',
    contactText: 'Call or message Arth Travels and tell us where you would love to go.',
    phone: 'Phone', call: 'Call us', whatsapp: 'Chat on WhatsApp',
    notConfigured: 'Contact number to be provided by client',
    whatsappMessage: 'Hi Arth Travels, I’m interested in planning a trip. ',
    memoriesKicker: 'Travel memories', memoriesTitle: 'Happy Customers, Beautiful Memories.',
    memoriesText: 'A collection of travel moments captured on the water, on the trail, and along the way.',
    sampleAsset: 'Sample image — replace with approved customer photo', gallery: 'Memory gallery',
    videoCount: '16 videos',
    homeMemoryTitles: ['Andaman tour', 'A Quiet Day on the Water', 'A Boat Ride Together'],
    memoryVideoTitles: ['A Green Escape', 'Walking the Island Trail', 'Views Along the Way', 'A Journey to Remember', 'A Shaded Forest Walk', 'Valley Under the Clouds', 'Along the Pine Trail', 'An Evening Together', 'The Trail Downhill', 'A Quiet Mountain Path', 'A Forest Pause', 'A Riverside Stroll', 'Steps to the Shrine', 'Prayer Flags on the Hillside', 'Misty Mountain Views', 'A Landmark Above the Valley'],
    feedback: 'Customer feedback', feedbackText: 'Reserved for approved customer feedback. No testimonial has been added.',
    videoPlaceholder: 'Approved customer travel video will be added here.',
    footerText: 'Thoughtful journeys, planned with care.', quickLinks: 'Explore', contactLabel: 'Contact',
    memories: 'Travel Memories', rights: 'Arth Travels. All rights reserved.', credit: 'Sample photography from Unsplash',
  },
  mr: {
    nav: ['मुख्यपृष्ठ', 'पर्यटनस्थळे', 'आमच्याबद्दल', 'संपर्क'],
    menu: 'मेनू उघडा', close: 'मेनू बंद करा',
    eyebrow: 'सुंदर नियोजन, मनापासून प्रवास',
    heroTitle: 'तुमचा प्रवास, आमची आवड.',
    heroText: 'तुमच्या इच्छा यादीतील ठिकाणांना आम्ही प्रेमळ नियोजन, स्थानिक माहिती आणि काळजीपूर्वक अविस्मरणीय प्रवासात रूपांतरित करतो.',
    explore: 'पर्यटनस्थळे पाहा', memoriesLink: 'प्रवासाच्या आठवणी पाहा', planTrip: 'सहल आखा',
    introKicker: 'Arth Travels मध्ये स्वागत आहे', introTitle: 'विचारपूर्वक प्रवास, सहज नियोजन.',
    introText: 'तुम्हाला काय अनुभवायचे आहे ते सांगा. तुमच्या आवडीनुसार आम्ही प्रवास आखू—पहिल्या कल्पनेपासून शेवटच्या ठिकाणापर्यंत.',
    videoKicker: 'प्रवासातील क्षण', videoTitle: 'आनंदाचे क्षण, आठवणींची साथ.',
    videoText: 'प्रवासातील काही सुंदर क्षण. आणखी आठवणी पाहा.',
    playWithSound: 'आवाजासह पाहा',
    travelMemory: 'प्रवासाची आठवण', videoCollection: 'प्रवासाच्या आठवणींचे व्हिडिओ',
    sampleVideo: 'नमुना प्रवास व्हिडिओ', preview: 'पूर्वावलोकन',
    destinationsKicker: 'पुढचे ठिकाण शोधा', destinationsTitle: 'प्रत्येक प्रवाशासाठी खास प्रवास.',
    destinationsText: 'प्रवासाचे नियोजन आणि ठिकाणे पाहण्यासाठी खालील प्रकारांपैकी एक निवडा.',
    domestic: 'देशांतर्गत प्रवास', domesticText: 'उपलब्ध देशांतर्गत प्रवास नियोजनातील सर्व ठिकाणे पाहा. प्रत्येक पोस्टर उघडून दिवसानुसार संपूर्ण कार्यक्रम वाचा.',
    international: 'आंतरराष्ट्रीय प्रवास', internationalText: 'थायलंड आणि भूतानपासून आग्नेय आशिया व श्रीलंकेपर्यंतच्या ११ सहली पाहा. ठिकाणाचे छायाचित्र निवडून प्रवास कार्यक्रम उघडा; उपलब्ध इंग्रजी किंवा मराठी आवृत्ती दाखवली जाईल.',
    corporate: 'MICE प्रवास', corporateText: 'MICE सहलींचे नियोजन लवकरच उपलब्ध होईल. खास कॉर्पोरेट प्रवास अनुभव तयार करत आहोत—कृपया लवकरच पुन्हा भेट द्या.', comingSoon: 'लवकरच येत आहे',
    pilgrimage: 'तीर्थयात्रा', pilgrimageText: 'उपलब्ध नियोजनात चारधाम, काशी–प्रयागराज–अयोध्या, गया आणि चित्रकूट यात्रांचा समावेश आहे.',
    itinerary: 'प्रवास कार्यक्रम', viewItinerary: 'प्रवास कार्यक्रम पाहा', closeItinerary: 'प्रवास कार्यक्रम बंद करा', itineraryLanguage: 'प्रवास कार्यक्रमाची भाषा', destinationPhoto: 'पर्यटनस्थळाचे छायाचित्र', suppliedLanguageOnly: 'निवडलेल्या भाषेतील कार्यक्रम उपलब्ध नाही; उपलब्ध पोस्टर दाखवले आहे.', zoomIn: 'मोठे करून पाहा', zoomOut: 'लहान करून पाहा', zoomReset: 'पूर्ण पोस्टर पाहा',
    aboutKicker: '५ जानेवारी २०२६ पासूनचा आमचा प्रवास', aboutTitle: 'प्रवास, जो ठिकाणांच्या कथा जवळ आणतो.',
    aboutIntro: 'Arth Travels ची सुरुवात ५ जानेवारी २०२६ रोजी झाली. तेव्हापासून कौटुंबिक, जोडप्यांच्या, एकट्याने, समूह आणि कॉर्पोरेट सहलींमधून २,००० हून अधिक प्रवाशांनी आमच्यासोबत प्रवास केला आहे.',
    founderKicker: 'आमचे संस्थापक', founderName: 'Anand Dave', founderRole: 'संस्थापक, Arth Travels',
    founderBio: '५ जानेवारी २०२६ रोजी Arth Travels सुरू झाल्यापासून २,००० हून अधिक प्रवाशांनी कौटुंबिक, जोडप्यांच्या, एकल, समूह आणि कॉर्पोरेट सहली केल्या आहेत. प्रत्येक सहल केवळ पर्यटनापुरती न राहता त्या ठिकाणच्या कथा आणि इतिहास जवळून समजून घेण्याचा अनुभव असावा, असा Anand यांचा विश्वास आहे.',
    storyKicker: 'फक्त दृश्यांपलीकडे', storyTitle: 'प्रत्येक ठिकाणाची एक कथा असते.',
    storyText: 'आम्ही स्थळे पाहतोच; पण त्या प्रत्येक ठिकाणाला अर्थ देणारा इतिहास, माणसे आणि घटना जाणून घेण्यासाठीही वेळ देतो.',
    historyPoints: [
      { place: 'अंदमान', detail: 'सेल्युलर जेलमध्ये Anand यांच्या मनोगतातून वीर सावरकर आणि भारतीय स्वातंत्र्यलढ्याचा इतिहास जाणून घ्या.' },
      { place: 'आग्रा', detail: 'ताजमहालासोबत आग्रा किल्ला आणि मुघलकालीन काळाच्या कथा समजून घ्या.' },
      { place: 'दिल्ली', detail: 'लाल किल्ला आणि कुतुबमिनार पाहताना भारताच्या राजधानीला आकार देणारे विविध ऐतिहासिक कालखंड जाणून घ्या.' },
      { place: 'काशी', detail: 'वाराणसीच्या ऐतिहासिक घाटांवर फिरताना शहराचा जिवंत वारसा आणि इतिहास जाणून घ्या.' },
      { place: 'प्रत्येक ठिकाणी', detail: 'स्थानिक वारसा आणि संदर्भामुळे पर्यटनाचा अनुभव अधिक अर्थपूर्ण होतो.' },
    ],
    journeyKicker: 'आतापर्यंतचा प्रवास', journeyTitle: '२,०००+ प्रवासी. असंख्य कथा. Arth सोबतचा एक प्रवास.',
    travellersValue: '२,०००+', travellersLabel: 'प्रवासी', travellersCopy: 'कुटुंब, जोडपी, एकल आणि समूह सहली',
    monthsValue: '१०', monthsLabel: 'महिने', monthsCopy: 'अविस्मरणीय अनुभव घडवताना',
    corporateValue: '५', corporateLabel: 'कॉर्पोरेट सहली', corporateCopy: 'प्रवासातून नाती दृढ करत',
    futureValue: '∞', futureLabel: 'आणखी अनेक सहली', futureCopy: 'आणि नव्या आठवणी अजून घडायच्या आहेत',
    contactKicker: 'चला, प्रवासाबद्दल बोलूया', contactTitle: 'तुमच्या पुढच्या प्रवासाची सुरुवात एका संवादाने होऊ शकते.',
    contactText: 'Arth Travels ला फोन किंवा संदेश करून तुम्हाला कुठे जायचे आहे ते सांगा.',
    phone: 'फोन', call: 'आम्हाला कॉल करा', whatsapp: 'WhatsApp वर संदेश करा',
    notConfigured: 'संपर्क क्रमांक ग्राहकाकडून मिळणे बाकी आहे',
    whatsappMessage: 'नमस्कार Arth Travels, मला सहलीचे नियोजन करायचे आहे. कृपया ठिकाणे आणि पॅकेजची माहिती पाठवा.',
    memoriesKicker: 'प्रवासाच्या आठवणी', memoriesTitle: 'आनंदी ग्राहक, सुंदर आठवणी.',
    memoriesText: 'पाण्यावर, हिरवळीच्या पायवाटांवर आणि प्रवासात टिपलेले सुंदर क्षण.',
    sampleAsset: 'नमुना चित्र — मान्यताप्राप्त ग्राहक फोटोने बदला', gallery: 'आठवणींची गॅलरी',
    videoCount: '१६ व्हिडिओ',
    homeMemoryTitles: ['अंदमान सहल', 'पाण्यावरचा निवांत दिवस', 'एकत्र केलेली बोट सफर'],
    memoryVideoTitles: ['हिरवाईतली सहल', 'बेटाच्या पायवाटेवर', 'प्रवासातील निसर्गदृश्ये', 'आठवणीत राहणारा प्रवास', 'झाडीतून जाणारी पायवाट', 'ढगांखालील दरी', 'पाइनच्या झाडांमधून', 'एकत्र घालवलेली संध्याकाळ', 'डोंगरउताराची वाट', 'डोंगरातील शांत पायवाट', 'जंगलातील निवांत क्षण', 'नदीकाठची सहल', 'मंदिराकडे जाणाऱ्या पायऱ्या', 'डोंगरावरील प्रार्थना ध्वज', 'धुक्यात हरवलेले डोंगर', 'दरीवरील उंच ठिकाण'],
    feedback: 'ग्राहक अभिप्राय', feedbackText: 'मान्यताप्राप्त ग्राहक अभिप्रायासाठी राखीव. कोणताही बनावट अभिप्राय जोडलेला नाही.',
    videoPlaceholder: 'मान्यताप्राप्त ग्राहक प्रवास व्हिडिओ येथे जोडला जाईल.',
    footerText: 'काळजीपूर्वक नियोजित, मनापासून प्रवास.', quickLinks: 'पाहा', contactLabel: 'संपर्क',
    memories: 'प्रवासाच्या आठवणी', rights: 'Arth Travels. सर्व हक्क राखीव.', credit: 'Unsplash वरील नमुना छायाचित्रे',
  },
}

const destinationNames = {
  en: {
    domestic: ['Maharashtra', 'Rajasthan', 'Kerala', 'Goa', 'Kashmir', 'Himachal Pradesh'],
    international: ['Dubai', 'Bali', 'Singapore', 'Thailand', 'Europe'],

    pilgrimage: ['Yamunotri', 'Gangotri', 'Kedarnath', 'Badrinath'],
  },
  mr: {
    domestic: ['महाराष्ट्र', 'राजस्थान', 'केरळ', 'गोवा', 'काश्मीर', 'हिमाचल प्रदेश'],
    international: ['दुबई', 'बाली', 'सिंगापूर', 'थायलंड', 'युरोप'],

    pilgrimage: ['यमुनोत्री', 'गंगोत्री', 'केदारनाथ', 'बद्रीनाथ'],
  },
}

const destinationImages = {
  domestic: [img.india, img.rajasthan, img.kerala, img.backwater, img.desert, img.hero],
  international: [img.temple, img.bali, img.coast, img.roadtrip, img.rajasthan],

  pilgrimage: [
    'https://upload.wikimedia.org/wikipedia/commons/b/b0/Kedarnathji-mandir.JPG',
    'https://upload.wikimedia.org/wikipedia/commons/2/22/Ganges_river_at_Varanasi_2008.jpeg',
    'https://upload.wikimedia.org/wikipedia/commons/8/8e/Mahabodhi_Temple_Bodh_Gaya_Bihar_India.jpg',
    'https://images.beyondyatra.com/dest/chitrakoot/places/ram-ghat-madhya-pradesh-india_img_1.jpg',
  ],
}

type ItineraryTrip = { id: string; slug?: string; en: string; mr: string; thumbnail: string; descriptionEn?: string; descriptionMr?: string; itineraryEn?: ManagedTrip['itinerary_en']; itineraryMr?: ManagedTrip['itinerary_mr']; english?: string; marathi?: string; published?: boolean; category?: TripCategory }
const domesticTrips: ItineraryTrip[] = [
  { id:'three-sisters', en:'Three Sisters · Assam, Meghalaya & Arunachal Pradesh', mr:'तीन भगिनी · आसाम, मेघालय आणि अरुणाचल प्रदेश', thumbnail:assetUrl('assets/Domestic/thumbnails/three-sisters.png'), english:'Domestic/3 sisters/3 sisters.jpg', marathi:'Domestic/3 sisters/3 sisters(marathi).jpg' },
  { id:'andaman-nicobar', en:'Andaman & Nicobar Islands', mr:'अंदमान आणि निकोबार बेटे', thumbnail:assetUrl('assets/Domestic/thumbnails/andaman-nicobar.png'), english:'Domestic/Andaman and Nicobar/Andaman and nicobar(eng).jpg', marathi:'Domestic/Andaman and Nicobar/Anadaman and nicobar(marathi).jpg' },
  { id:'andaman', en:'Andaman Island Tour', mr:'अंदमान बेट सहल', thumbnail:assetUrl('assets/Domestic/thumbnails/andaman-island.png'), english:'Domestic/Andaman and Nicobar/Andaman(eng).jpg', marathi:'Domestic/Andaman and Nicobar/Andaman (marathi).jpg' },
  { id:'coastal-karnataka', en:'Coastal Karnataka', mr:'किनारी कर्नाटक', thumbnail:assetUrl('assets/Domestic/thumbnails/coastal-karnataka.png'), english:'Domestic/Coastal Karnataka/coastal karnataka(eng).jpg', marathi:'Domestic/Coastal Karnataka/coastal karnataka.jpg' },
  { id:'delhi-agra-jaipur', en:'Delhi · Agra · Jaipur', mr:'दिल्ली · आग्रा · जयपूर', thumbnail:'https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=900&q=84', english:'Domestic/Delhi-Agra-jaipur/Delhi-Agra-jaipur(eng).jpg', marathi:'Domestic/Delhi-Agra-jaipur/Delhi-Agra-jaipur.jpg' },
  { id:'delhi-agra-mathura-amritsar', en:'Delhi · Agra · Mathura · Amritsar', mr:'दिल्ली · आग्रा · मथुरा · अमृतसर', thumbnail:assetUrl('assets/Domestic/thumbnails/delhi-agra-mathura.png'), english:'Domestic/Delhi-Agra-Mathura-Amritsar/Delhi-Agra-Mathura-Amritsar (eng).jpg', marathi:'Domestic/Delhi-Agra-Mathura-Amritsar/Delhi-Agra-Mathura-Amritsar.jpg' },
  { id:'hyderabad', en:'Hyderabad', mr:'हैदराबाद', thumbnail:'https://images.unsplash.com/photo-1696941515998-d83f24967aca?auto=format&fit=crop&w=900&q=84', marathi:'Domestic/Hyderabad/Hyderabad.jpg' },
  { id:'kerala', en:'Kerala', mr:'केरळ', thumbnail:img.kerala, english:'Domestic/Kerala/kerala(eng).jpg', marathi:'Domestic/Kerala/kerala(marathi).jpg' },
  { id:'kerala-rameshwaram-madurai', en:'Kerala · Rameshwaram · Madurai', mr:'केरळ · रामेश्वरम · मदुराई', thumbnail:assetUrl('assets/Domestic/thumbnails/kerala-rameshwaram-madurai.png'), english:'Domestic/Kerala-Rameshwaram-Madurai/Kerala-rameshwaram-madurai(eng).jpg', marathi:'Domestic/Kerala-Rameshwaram-Madurai/Kerala-rameshwaram-madurai(marathi).jpg' },
  { id:'lakshadweep', en:'Lakshadweep', mr:'लक्षद्वीप', thumbnail:assetUrl('assets/Domestic/thumbnails/lakshadweep.png'), english:'Domestic/Lakshadweep/Lakshadweep.jpg' },
  { id:'leh-ladakh', en:'Leh Ladakh', mr:'लेह लडाख', thumbnail:assetUrl('assets/Domestic/thumbnails/leh-ladakh.png'), english:'Domestic/Leh Ladakh/Leh Ladakh(eng).jpg', marathi:'Domestic/Leh Ladakh/Leh Ladakh(marathi).jpg' },
  { id:'meghalaya', en:'Meghalaya', mr:'मेघालय', thumbnail:assetUrl('assets/Domestic/thumbnails/meghalaya.png'), english:'Domestic/Meghalya/Meghalya.jpg' },
  { id:'odisha', en:'Odisha', mr:'ओडिशा', thumbnail:assetUrl('assets/Domestic/thumbnails/odisha.png'), english:'Domestic/Odisha/odisha(eng).jpg', marathi:'Domestic/Odisha/odisha.jpg' },
  { id:'pathankot-dalhousie', en:'Pathankot · Dalhousie', mr:'पठाणकोट · डलहौसी', thumbnail:assetUrl('assets/Domestic/thumbnails/pathankot-dalhousie.png'), english:'Domestic/Pathankot Dalhouse/pathankot dalhouse(eng).jpg', marathi:'Domestic/Pathankot Dalhouse/Pathankot dalhouse.jpg' },
  { id:'rajasthan', en:'Rajasthan · Mewar', mr:'राजस्थान · मेवाड', thumbnail:img.rajasthan, english:'Domestic/Rajasthan/Rajasthan.jpg', marathi:'Domestic/Rajasthan/Rajasthan(marathi).jpg' },
  { id:'shimla-kullu-manali', en:'Shimla · Kullu · Manali', mr:'शिमला · कुल्लू · मनाली', thumbnail:'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=84', english:'Domestic/Shimla-kullu-manali/Shimla-kullu-manali(eng).jpg', marathi:'Domestic/Shimla-kullu-manali/Shimla-kullu-manali(marathi).jpg' },
  { id:'sikkim-darjeeling', en:'Sikkim · Darjeeling', mr:'सिक्कीम · दार्जिलिंग', thumbnail:'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=84', english:'Domestic/Sikkim-Darjeeling/Sikkim-Darjeeling.jpg', marathi:'Domestic/Sikkim-Darjeeling/Sikkim-Darjeeling(marathi).jpg' },
  { id:'spiti-valley', en:'Spiti Valley', mr:'स्पिती व्हॅली', thumbnail:assetUrl('assets/Domestic/thumbnails/spiti-valley.png'), english:'Domestic/Spiti Valley/spiti valley.jpg', marathi:'Domestic/Spiti Valley/spiti valley(marathi).jpg' },
]

const internationalTrips: ItineraryTrip[] = [
  { id:'bangkok-pattaya', en:'Bangkok · Pattaya · 4 Nights / 5 Days', mr:'बँकॉक · पटाया · ४ रात्री / ५ दिवस', thumbnail:'https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=900&q=84', english:'International/Bangkok-pattaya/Bangkok-pattaya.jpg', marathi:'International/Bangkok-pattaya/Bangkok-pattaya(marathi).jpg' },
  { id:'bhutan', en:'Bhutan · 6 Nights / 7 Days', mr:'भूतान · ६ रात्री / ७ दिवस', thumbnail:'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=84', english:'International/Bhutan/bhutan(eng).jpg', marathi:'International/Bhutan/bhutan(marathi).jpg' },
  { id:'cambodia-vietnam', en:'Cambodia · Vietnam · 10 Nights / 11 Days', mr:'कंबोडिया · व्हिएतनाम · १० रात्री / ११ दिवस', thumbnail:assetUrl('assets/International/thumbnails/cambodia-vietnam.jpg'), english:'International/Vietnam/vietnam(english).jpg', marathi:'International/Cambodia and vietnam/Cambodia and vietnam.jpg' },
  { id:'dubai', en:'Dubai · 4 Nights / 5 Days', mr:'दुबई · ४ रात्री / ५ दिवस', thumbnail:assetUrl('assets/International/thumbnails/dubai.jpg'), english:'International/Dubai/Dubai 4nights 5days (English).png', marathi:'International/Dubai/Dubai(marathi).jpg' },
  { id:'dubai-abu-dhabi', en:'Dubai · Abu Dhabi · 5 Nights / 6 Days', mr:'दुबई · अबू धाबी · ५ रात्री / ६ दिवस', thumbnail:assetUrl('assets/International/thumbnails/dubai-abu-dhabi.jpg'), english:'International/Dubai-abudhabi/Dubai-abudhabi(eng).jpg', marathi:'International/Dubai-abudhabi/Dubai-abudhabi.jpg' },
  { id:'enchanting-vietnam', en:'Enchanting Vietnam · 8 Nights / 9 Days', mr:'एनचॅंटिंग व्हिएतनाम · ८ रात्री / ९ दिवस', thumbnail:assetUrl('assets/International/thumbnails/enchanting-vietnam.jpg'), english:'International/Enchanting vietnam and phuc/enchanting vietnam(eng).jpg', marathi:'International/Enchanting vietnam and phuc/enchanting viet.jpg' },
  { id:'vietnam-phu-quoc', en:'Vietnam with Phu Quoc · 10 Nights / 11 Days', mr:'फु क्वोकसह व्हिएतनाम · १० रात्री / ११ दिवस', thumbnail:assetUrl('assets/International/thumbnails/vietnam-phu-quoc.jpg'), marathi:'International/Enchanting vietnam and phuc/enchanting vietnam.jpg' },
  { id:'singapore-malaysia', en:'Singapore · Malaysia · 7 Nights / 8 Days', mr:'सिंगापूर · मलेशिया · ७ रात्री / ८ दिवस', thumbnail:assetUrl('assets/International/thumbnails/singapore-malaysia.jpg'), english:'International/Singapore & Malaysia/singapore and malayasia(eng).jpg', marathi:'International/Singapore & Malaysia/singapore and malayasia 2.jpg' },
  { id:'singapore-malaysia-short', en:'Singapore · Malaysia · 5 Nights / 6 Days', mr:'सिंगापूर · मलेशिया · ५ रात्री / ६ दिवस', thumbnail:assetUrl('assets/International/thumbnails/singapore-malaysia.jpg'), english:'International/Singapore & Malaysia/Singapore Malaysia 5days 6nights (English).png', marathi:'International/Singapore & Malaysia/Singapore and malaysia(marathi).jpg' },
  { id:'sri-lanka', en:'Sri Lanka · 5 Nights / 6 Days', mr:'श्रीलंका · ५ रात्री / ६ दिवस', thumbnail:assetUrl('assets/International/thumbnails/sri-lanka.jpg'), english:'International/Srilanka/srilanka(eng).jpg', marathi:'International/Srilanka/Srilanka.jpg' },
  { id:'vietnam', en:'Vietnam · 6 Nights / 7 Days', mr:'व्हिएतनाम · ६ रात्री / ७ दिवस', thumbnail:assetUrl('assets/International/thumbnails/vietnam.jpg'), english:'International/Vietnam/Vietnam 6days 7nights (English).png', marathi:'International/Vietnam/Vietnam marathi.jpg' },
]

const pilgrimageTrips: ItineraryTrip[] = [
  { id:'char-dham', en:'Char Dham Yatra · 11 Nights / 12 Days', mr:'चारधाम यात्रा · ११ रात्री / १२ दिवस', thumbnail:assetUrl('assets/Pilgrimage/thumbnails/char-dham-collage.png'), english:'Pilgrimage/Char Dhaam yatra/Char Dhaam yatra(eng).jpg', marathi:'Pilgrimage/Char Dhaam yatra/Char Dhaam yatra(marathi).jpg' },
  { id:'kashi-prayagraj-ayodhya', en:'Kashi · Prayagraj · Ayodhya', mr:'काशी · प्रयागराज · अयोध्या', thumbnail:assetUrl('assets/Pilgrimage/thumbnails/ayodhya-ram-mandir.png'), english:'Pilgrimage/Kashi-prayagraj-ayoydhya/Kashi-prayagraj-ayoydhya(eng).jpg', marathi:'Pilgrimage/Kashi-prayagraj-ayoydhya/Kashi-praygraj-ayoydhya(marathi).jpg' },
  { id:'kashi-prayagraj-ayodhya-gaya', en:'Kashi · Prayagraj · Ayodhya · Gaya', mr:'काशी · प्रयागराज · अयोध्या · गया', thumbnail:destinationImages.pilgrimage[1], english:'Pilgrimage/Kashi-prayagraj-ayoydhya-gaya/Kashi-prayagraj-ayoydhya-gaya(eng).jpg', marathi:'Pilgrimage/Kashi-prayagraj-ayoydhya-gaya/Kashi-prayagraj-ayoydhya-gaya.jpg' },
  { id:'kashi-prayagraj-ayodhya-chitrakoot', en:'Kashi · Prayagraj · Ayodhya · Chitrakoot', mr:'काशी · प्रयागराज · अयोध्या · चित्रकूट', thumbnail:assetUrl('assets/Pilgrimage/thumbnails/varanasi-ghats.png'), english:'Pilgrimage/Kashi-praygraj-ayoydhya-chitrakoot/Kashi-praygraj-ayoydhya-chitrakoot(eng).jpg', marathi:'Pilgrimage/Kashi-praygraj-ayoydhya-chitrakoot/Kashi-praygraj-ayoydhya-chitrakoot(marathi).jpg' },
]

function itineraryFor(trip: ItineraryTrip, language: Language) {
  const path = language === 'mr' ? (trip.marathi || trip.english) : (trip.english || trip.marathi)
  return path ? (/^https?:\/\//i.test(path) ? path : assetUrl(`assets/${path}`)) : ''
}

function managedTripToDisplay(trip: ManagedTrip): ItineraryTrip {
  return {
    id: trip.id, slug: trip.slug || trip.id, en: trip.name_en, mr: trip.name_mr || trip.name_en,
    descriptionEn: trip.description_en || '', descriptionMr: trip.description_mr || '', itineraryEn: trip.itinerary_en || [], itineraryMr: trip.itinerary_mr || [],
    thumbnail: getPublicFile(trip.thumbnail_path),
    english: getPublicFile(trip.itinerary_en_path), marathi: getPublicFile(trip.itinerary_mr_path),
    published: trip.published, category: trip.category,
  }
}

function mergeManagedTrips(defaults: ItineraryTrip[], managed: ManagedTrip[], category: TripCategory) {
  const saved = new Map(managed.map(item => [item.id, item]))
  const seen = new Set<string>()
  const output = defaults.flatMap(item => {
    seen.add(item.id)
    const replacement = saved.get(item.id)
    if (replacement) return replacement.category === category && replacement.published ? [managedTripToDisplay(replacement)] : []
    return [item]
  })
  for (const item of managed) if (item.category === category && item.published && !seen.has(item.id)) output.push(managedTripToDisplay(item))
  return output
}

function getPage(): Page {
  const route = import.meta.env.BASE_URL.startsWith('/Arth-travels/') || window.location.hash.startsWith('#/')
    ? window.location.hash.replace(/^#\/?/, '')
    : window.location.pathname.replace(import.meta.env.BASE_URL, '')
  const segments = route.split('/').filter(Boolean)
  const page = (segments[0] === 'mr' ? segments[1] : segments[0]) as Page
  const pageIndex = segments[0] === 'mr' ? 1 : 0
  if (page === 'tours' || (page === 'destinations' && segments.length > pageIndex + 1)) return 'trip'
  return ['home', 'destinations', 'about', 'contact', 'memories', 'admin'].includes(page) ? page : 'home'
}

function getTripSlug() {
  const route = import.meta.env.BASE_URL.startsWith('/Arth-travels/') || window.location.hash.startsWith('#/')
    ? window.location.hash.replace(/^#\/?/, '')
    : window.location.pathname.replace(import.meta.env.BASE_URL, '')
  const segments = route.split('/').filter(Boolean)
  const start = segments[0] === 'mr' ? 1 : 0
  return segments[start] === 'tours' || segments[start] === 'destinations' ? segments[start + 1] || '' : ''
}

function Link({ page, className = '', children, onClick }: { page: Page; className?: string; children: React.ReactNode; onClick?: () => void }) {
  const language = useContext(LanguageContext)
  const href = getRouteHref(page, language)
  return <a className={className} href={href} onClick={() => { onClick?.(); if (page === 'destinations' || page === 'home') window.dispatchEvent(new Event('arth:open-trip-planner')) }}>{children}</a>
}
function Arrow() { return <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 6l4 4-4 4" /></svg> }

function Brand({ compact = false, footer = false }: { compact?: boolean; footer?: boolean }) {
  const branding = useContext(BrandingContext)
  return <Link page="home" className={`brand ${compact ? 'brand--compact' : ''}`}>
    <span className="brand__mark"><img src={getPublicFile(branding.emblem)} alt="" /></span>
    {!footer && <img className="brand__wordmark" src={getPublicFile(branding.wordmark)} alt="Arth Group" />}
  </Link>
}

function Header({ language, page, tripSlug }: { language: Language; page: Page; tripSlug?: string }) {
  const [open, setOpen] = useState(false)
  const t = content[language]
  const pages: Page[] = ['home', 'destinations', 'about', 'contact']
  const Switcher = ({ mobile = false }) => <div className={`language ${mobile ? 'mobile-language' : 'desktop-language'}`}>
    <a className={language === 'en' ? 'selected' : ''} href={getRouteHref(page, 'en', tripSlug)} lang="en" aria-current={language === 'en' ? 'page' : undefined}>English</a><span>|</span>
    <a className={language === 'mr' ? 'selected' : ''} href={getRouteHref(page, 'mr', tripSlug)} lang="mr" aria-current={language === 'mr' ? 'page' : undefined}>मराठी</a>
  </div>
  return <header className="site-header"><div className="header-inner">
    <Brand />
    <nav className={`main-nav ${open ? 'is-open' : ''}`} aria-label="Main navigation">
      {pages.map((target, i) => <Link key={target} page={target} className={page === target ? 'active' : ''} onClick={() => setOpen(false)}>{t.nav[i]}</Link>)}
      <Switcher mobile />
    </nav>
    <div className="header-actions"><Switcher /><button className={`menu-button ${open ? 'is-open' : ''}`} aria-label={open ? t.close : t.menu} aria-expanded={open} onClick={() => setOpen(!open)}><span /><span /></button></div>
  </div></header>
}

function Footer({ language }: { language: Language }) {
  const t = content[language]
  return <footer className="footer">
    <div className="footer-main">
      <div><Brand compact footer /><p>{t.footerText}</p></div>
      <div className="footer-column"><strong>{t.quickLinks}</strong><Link page="destinations">{t.nav[1]}</Link><Link page="about">{t.nav[2]}</Link><Link page="memories">{t.memories}</Link></div>
      <div className="footer-column"><strong>{t.contactLabel}</strong>{COMPANY.phone ? <a href={`tel:${COMPANY.phone}`}>{COMPANY.phoneDisplay}</a> : <span>{t.notConfigured}</span>}<Link page="contact">{t.nav[3]}</Link></div>
    </div>
    <div className="footer-base"><span>© {new Date().getFullYear()} {t.rights}</span><span>{t.credit}</span></div>
  </footer>
}

function Heading({ kicker, title, text, center = false }: { kicker: string; title: string; text?: string; center?: boolean }) {
  return <div className={`section-heading ${center ? 'section-heading--center' : ''}`}><span className="kicker">{kicker}</span><h2>{title}</h2>{text && <p>{text}</p>}</div>
}

function VideoCard({ language, large = false }: { language: Language; large?: boolean }) {
  const t = content[language]
  return <div className={`video-card ${large ? 'video-card--large' : ''}`}>
    <img src={img.friends} alt={t.sampleVideo} /><div className="video-shade" /><span className="sample-label">{t.sampleVideo}</span>
    <span className="play-button"><svg viewBox="0 0 24 24"><path d="m9 7 7 5-7 5V7Z" /></svg></span>
    <span className="video-caption">{large ? t.videoPlaceholder : t.preview}</span>
  </div>
}

function TravelVideoCarousel({ language }: { language: Language }) {
  const t = content[language]
  const videos = [1, 2, 3]
  const [playbackBlocked, setPlaybackBlocked] = useState(false)
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([])
  useEffect(() => {
    const video = videoRefs.current[0]
    if (!video) return
    video.muted = false
    video.volume = 1
    video.play().then(() => setPlaybackBlocked(false)).catch(() => setPlaybackBlocked(true))
  }, [])
  const playWithSound = () => {
    const video = videoRefs.current[0]
    if (!video) return
    video.muted = false
    video.volume = 1
    video.play().then(() => setPlaybackBlocked(false)).catch(() => setPlaybackBlocked(true))
  }
  return <div className="home-memory-videos" aria-label={t.videoTitle}>
    {videos.map((number, index) => <article className="home-memory-videos__card" key={number}>
      <div className="home-memory-videos__frame">
        <video ref={element => { videoRefs.current[index] = element }} controls autoPlay muted={index !== 0} loop preload={index === 0 ? 'auto' : 'metadata'} playsInline aria-label={t.homeMemoryTitles[index]}>
          <source src={assetUrl(`assets/Travel memories/${number}.mp4`)} type="video/mp4" />
          {t.videoPlaceholder}
        </video>
        {index === 0 && playbackBlocked && <button className="travel-video-carousel__sound" onClick={playWithSound}>{t.playWithSound}</button>}
      </div>
      <h3>{t.homeMemoryTitles[index]}</h3>
    </article>)}
  </div>
}

function Home({ language, onPlan }: { language: Language; onPlan: () => void }) {
  const t = content[language]
  return <main>
    <section className="hero">
      <img className="hero__image" src={img.hero} alt="Boat journey through green Kerala backwaters" /><div className="hero__overlay" />
      <div className="hero__content"><span className="eyebrow">{t.eyebrow}</span><h1>{t.heroTitle}</h1><p>{t.heroText}</p>
        <div className="hero__actions"><Link page="destinations" className="button button--light">{t.explore}<Arrow /></Link><Link page="memories" className="text-link text-link--light">{t.memoriesLink}<Arrow /></Link></div>
      </div><div className="hero__index"><span>01</span><i /><span>05</span></div>
    </section>
    <section className="intro section"><Heading kicker={t.introKicker} title={t.introTitle} text={t.introText} /><div className="intro__note"><span>AT</span><p>{language === 'en' ? 'Personal planning. Meaningful places. Unhurried moments.' : 'वैयक्तिक नियोजन. अर्थपूर्ण ठिकाणे. निवांत क्षण.'}</p></div></section>
    <section className="video-section section"><div className="video-copy"><Heading kicker={t.videoKicker} title={t.videoTitle} text={t.videoText} /><Link page="memories" className="text-link">{t.memoriesLink}<Arrow /></Link></div><TravelVideoCarousel language={language} /></section>
  </main>
}

function DestinationSection({ title, text, names, images, editable }: { title: string; text: string; names: string[]; images: string[]; editable?: boolean }) {
  return <section className="destination-group">
    <div className="destination-group__heading"><h2>{title}</h2><p>{text}</p></div>
    <div className="destination-grid">{names.map((name, i) => <article className="destination-card" key={name}><img src={images[i]} alt="" /><div className="destination-card__shade" />{editable && <span className="edit-tag">Editable</span>}<h3>{name}</h3></article>)}</div>
  </section>
}

function ItineraryGallery({ language, t, trips, title, text }: { language: Language; t: typeof content.en | typeof content.mr; trips: ItineraryTrip[]; title: string; text: string }) {
  const [activeTrip, setActiveTrip] = useState<ItineraryTrip | null>(null)
  const [zoom, setZoom] = useState(1)
  useEffect(() => {
    if (!activeTrip) return
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setActiveTrip(null) }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', closeOnEscape)
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', closeOnEscape) }
  }, [activeTrip])
  const exactLanguage = (trip: ItineraryTrip) => language === 'mr' ? trip.marathi : trip.english
  return <>
    <section className="destination-group domestic-itineraries">
      <div className="destination-group__heading"><div><span className="kicker">{t.itinerary}</span><h2>{title}</h2></div><p>{text}</p></div>
      <div className="domestic-itinerary-grid">{trips.map(trip => {
        return <article className="domestic-itinerary-card" key={trip.id}>
          <div className="domestic-itinerary-card__photo"><img src={trip.thumbnail} alt={`${trip[language]} — ${t.destinationPhoto}`} loading="lazy" /><span>{t.destinationPhoto}</span></div>
          <div className="domestic-itinerary-card__copy"><h3>{trip[language]}</h3>{!exactLanguage(trip) && <p>{t.suppliedLanguageOnly}</p>}
            <a className="text-link" href={getRouteHref('trip', language, trip.slug || trip.id)}>{language === 'mr' ? 'सहल तपशील' : 'Tour details'}<Arrow /></a>
            <button className="text-link" onClick={() => { setZoom(1); setActiveTrip(trip) }} aria-haspopup="dialog">{t.viewItinerary}<Arrow /></button>
          </div>
        </article>
      })}</div>
    </section>
    {activeTrip && <div className="itinerary-modal" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setActiveTrip(null) }}>
      <section className="itinerary-modal__dialog" role="dialog" aria-modal="true" aria-label={`${activeTrip[language]} — ${t.itinerary}`}>
        <header className="itinerary-modal__header"><div><span className="kicker">{t.itinerary}</span><h2>{activeTrip[language]}</h2></div><button className="itinerary-modal__close" onClick={() => setActiveTrip(null)} aria-label={t.closeItinerary}>×</button></header>
        {!exactLanguage(activeTrip) && <p className="itinerary-modal__note">{t.suppliedLanguageOnly}</p>}
        <div className="itinerary-modal__image">
          <div className="itinerary-modal__zoom" aria-label={t.itinerary}>
            <button type="button" onClick={() => setZoom(value => Math.max(.75, value - .25))} aria-label={t.zoomOut} disabled={zoom <= .75}>−</button>
            <output aria-live="polite">{Math.round(zoom * 100)}%</output>
            <button type="button" onClick={() => setZoom(value => Math.min(2.5, value + .25))} aria-label={t.zoomIn} disabled={zoom >= 2.5}>+</button>
            <button type="button" className="itinerary-modal__zoom-reset" onClick={() => setZoom(1)}>{t.zoomReset}</button>
          </div>
          <img style={{ width: `${zoom * 100}%`, maxWidth: 'none' }} src={itineraryFor(activeTrip, language)} alt={`${activeTrip[language]} — ${t.itinerary}`} />
        </div>
      </section>
    </div>}
  </>
}

function TripDetail({ trip, language, onPlan }: { trip: ItineraryTrip; language: Language; onPlan: () => void }) {
  const isMr = language === 'mr'
  const name = isMr ? trip.mr : trip.en
  const description = isMr ? trip.descriptionMr : trip.descriptionEn
  const savedDays = (isMr ? trip.itineraryMr : trip.itineraryEn) || []
  const days = savedDays.length ? savedDays : posterItineraries[trip.slug || trip.id]?.[isMr ? 'mr' : 'en'] || posterDays(trip.slug || trip.id, language)
  const poster = isMr ? (trip.marathi || trip.english) : (trip.english || trip.marathi)
  return <main className="trip-detail-page">
  <nav className="trip-breadcrumb" aria-label={isMr ? 'सहल मार्ग' : 'Breadcrumb'}>
    <a href={getRouteHref('home', language)}>{isMr ? 'मुख्यपृष्ठ' : 'Home'}</a><span aria-hidden="true">/</span>
    <a href={getRouteHref('destinations', language)}>{isMr ? 'पर्यटनस्थळे' : 'Destinations'}</a><span aria-hidden="true">/</span><span aria-current="page">{name}</span>
  </nav>
  <section className="trip-detail-hero">
    <div className="trip-detail-hero__copy">
      <span className="trip-detail-label">{isMr ? 'Arth Travels सहल' : 'Arth Travels tour'}</span>
      <h1>{name}</h1>
      {description && <p>{description}</p>}
      <div className="trip-detail-actions"><button className="button button--dark" onClick={onPlan}>{isMr ? 'या सहलीबद्दल विचारा' : 'Enquire about this tour'}<Arrow /></button>
      {days.length > 0 && <a className="trip-detail-jump" href="#itinerary">{isMr ? 'प्रवास कार्यक्रम पाहा' : 'View itinerary'} ↓</a>}</div>
    </div>
    {trip.thumbnail && <div className="trip-detail-hero__image"><img src={trip.thumbnail} alt={name} fetchPriority="high" /></div>}
  </section>
  {days.length > 0 && <section id="itinerary" className="trip-detail-itinerary"><span className="kicker">{isMr ? 'दिवसानुसार प्रवास कार्यक्रम' : 'Day-by-day itinerary'}</span><h2>{isMr ? 'तुमच्या प्रवासाची रूपरेषा' : 'Your journey, day by day'}</h2><ol>{days.map((day, index) => <li key={`${day.day}-${index}`}><span>{isMr ? `दिवस ${day.day}` : `Day ${day.day}`}</span><div><h3>{day.title}</h3>{day.description && <p>{day.description}</p>}</div></li>)}</ol></section>}
  {poster && <section className="trip-detail-poster"><span className="kicker">{isMr ? 'पूर्ण प्रवास कार्यक्रम' : 'Complete tour poster'}</span><img src={/^https?:\/\//i.test(poster) ? poster : assetUrl(`assets/${poster}`)} alt={`${name} — ${isMr ? 'प्रवास कार्यक्रम' : 'itinerary poster'}`} loading="lazy" /></section>}
  {days.length === 0 && !description && <section className="trip-detail-itinerary"><p>{isMr ? 'या सहलीचे तपशील लवकरच उपलब्ध होतील.' : 'Detailed itinerary coming soon. Contact us to discuss this tour.'}</p></section>}
  </main>
}

function Destinations({ language, managedTrips }: { language: Language; managedTrips: ManagedTrip[] }) {
  const t = content[language], names = destinationNames[language]
  const domestic = mergeManagedTrips(domesticTrips, managedTrips, 'domestic')
  const international = mergeManagedTrips(internationalTrips, managedTrips, 'international')
  const pilgrimage = mergeManagedTrips(pilgrimageTrips, managedTrips, 'pilgrimage')
  const [activeCategory, setActiveCategory] = useState<'domestic' | 'international' | 'mice' | 'pilgrimage'>('domestic')
  const categories = [
    { id:'domestic' as const, label:t.domestic },
    { id:'international' as const, label:t.international },
    { id:'mice' as const, label:t.corporate },
    { id:'pilgrimage' as const, label:t.pilgrimage },
  ]
  return <main>
    <section className="page-intro"><Heading kicker={t.destinationsKicker} title={t.destinationsTitle} text={t.destinationsText} center /></section>
    <div className="destinations-wrap">
      <div className="destination-tabs" role="tablist" aria-label={t.destinationsKicker}>
        {categories.map((category, index) => <button key={category.id} id={`destination-tab-${category.id}`} className={activeCategory === category.id ? 'destination-tab is-active' : 'destination-tab'} role="tab" aria-selected={activeCategory === category.id} aria-controls="destination-tab-panel" tabIndex={activeCategory === category.id ? 0 : -1} onClick={() => setActiveCategory(category.id)}>
          <span className="destination-tab__number">0{index + 1}</span><span>{category.label}</span><Arrow />
        </button>)}
      </div>
      <div className="destination-tab-panel" id="destination-tab-panel" role="tabpanel" aria-labelledby={`destination-tab-${activeCategory}`}>
        {activeCategory === 'domestic' && <ItineraryGallery language={language} t={t} trips={domestic} title={t.domestic} text={t.domesticText} />}
        {activeCategory === 'international' && <ItineraryGallery language={language} t={t} trips={international} title={t.international} text={t.internationalText} />}
        {activeCategory === 'mice' && (mergeManagedTrips([], managedTrips, 'mice').length ? <ItineraryGallery language={language} t={t} trips={mergeManagedTrips([], managedTrips, 'mice')} title={t.corporate} text={language === 'en' ? 'Corporate journeys, meetings and group experiences planned around your team.' : 'तुमच्या टीमसाठी नियोजित कॉर्पोरेट सहली, बैठका आणि समूह अनुभव.'} /> : <section className="destination-group"><div className="mice-coming-soon" role="status"><span className="kicker">{t.corporate}</span><h2>{t.comingSoon}</h2><p>{t.corporateText}</p></div></section>)}
        {activeCategory === 'pilgrimage' && <ItineraryGallery language={language} t={t} trips={pilgrimage} title={t.pilgrimage} text={t.pilgrimageText} />}
      </div>
    </div>
  </main>
}

function resolveAboutMedia(path: string | undefined) {
  if (!path) return ''
  if (path.startsWith('site-assets:')) return assetUrl(path.slice('site-assets:'.length))
  return getPublicFile(path)
}

function isVideoMedia(path: string) {
  return /\.(mp4|webm|mov)(\?|$)/i.test(path)
}

function About({ language }: { language: Language }) {
  const t = content[language]
  const [aboutData, setAboutData] = useState<AboutContent>(defaultAbout)
  const [customSections, setCustomSections] = useState<AboutSection[]>([])

  useEffect(() => {
    let active = true
    Promise.all([
      fetchAboutContent().catch(() => null),
      fetchAboutSections().catch(() => []),
    ]).then(([savedAbout, sections]) => {
      if (!active) return
      if (savedAbout) {
        setAboutData({
          id: 'main',
          en: {
            ...defaultAbout.en,
            ...savedAbout.en,
            historyPoints: savedAbout.en?.historyPoints?.length ? savedAbout.en.historyPoints : defaultAbout.en.historyPoints,
          },
          mr: {
            ...defaultAbout.mr,
            ...savedAbout.mr,
            historyPoints: savedAbout.mr?.historyPoints?.length ? savedAbout.mr.historyPoints : defaultAbout.mr.historyPoints,
          },
          photos: {
            ...defaultAbout.photos,
            ...savedAbout.photos,
          },
          branding: {
            ...defaultAbout.branding,
            ...savedAbout.branding,
          },
        })
      }
      setCustomSections(sections)
    })
    return () => { active = false }
  }, [])

  const copy = aboutData[language]
  const testimonials = customSections.filter(item => item.type === 'testimonial')
  const extraSections = customSections.filter(item => item.type !== 'testimonial')

  const stats = [
    { value: t.travellersValue, label: t.travellersLabel, copy: t.travellersCopy },
    { value: t.monthsValue, label: t.monthsLabel, copy: t.monthsCopy },
    { value: t.corporateValue, label: t.corporateLabel, copy: t.corporateCopy },
    { value: t.futureValue, label: t.futureLabel, copy: t.futureCopy },
  ]

  return <main>
    <section className="founder-feature section">
      <div className="founder-gallery" aria-label={language === 'en' ? `Photos of ${copy.founderName}` : `${copy.founderName} यांची छायाचित्रे`}>
        <figure className="founder-gallery__main">
          <img src={resolveAboutMedia(aboutData.photos.main)} alt={language === 'en' ? `Portrait of ${copy.founderName}` : `${copy.founderName} यांचे छायाचित्र`} />
          <figcaption><strong>{copy.founderName}</strong><span>{copy.founderRole}</span></figcaption>
        </figure>
        <div className="founder-gallery__secondary">
          <figure>
            <img src={resolveAboutMedia(aboutData.photos.second)} alt={copy.storyTitle} />
            <figcaption>{language === 'en' ? 'Sharing ideas with an audience' : 'श्रोत्यांशी विचारांची देवाणघेवाण'}</figcaption>
          </figure>
          <figure>
            <img src={resolveAboutMedia(aboutData.photos.third)} alt={copy.storyTitle} />
            <figcaption>{language === 'en' ? 'A moment from a community event' : 'समुदायिक कार्यक्रमातील एक क्षण'}</figcaption>
          </figure>
        </div>
      </div>
      <div className="founder-feature__copy">
        <span className="kicker">{copy.founderKicker}</span>
        <h2>{copy.founderName}</h2>
        <span className="founder-feature__role">{copy.founderRole}</span>
        <p>{copy.founderBio}</p>
        <aside className="founder-feature__story">
          <span>{copy.storyKicker}</span>
          <h3>{copy.storyTitle}</h3>
          <p>{copy.storyText}</p>
          <ul>
            {copy.historyPoints.map((point, index) => (
              <li key={`${point.place}-${index}`}><strong>{point.place}</strong><span>{point.detail}</span></li>
            ))}
          </ul>
        </aside>
      </div>
    </section>

    <section className="journey-stats-wrap">
      <div className="journey-stats">
        <span className="journey-stats__kicker">{t.journeyKicker}</span>
        <div className="journey-stats__grid">
          {stats.map(stat => (
            <article className="journey-stat" key={stat.label}>
              <strong>{stat.value}</strong>
              <h3>{stat.label}</h3>
              <p>{stat.copy}</p>
            </article>
          ))}
        </div>
        <div className="journey-stats__footer">{t.journeyTitle}</div>
      </div>
    </section>

    {extraSections.length > 0 && (
      <section className="memory-video-collection section" aria-label={language === 'mr' ? 'अतिरिक्त विभाग' : 'More from Arth Travels'}>
        <div className="gallery-heading">
          <h2>{language === 'mr' ? 'अधिक माहिती' : 'More About Us'}</h2>
          <span>{extraSections.length}</span>
        </div>
        <div className="memory-video-grid">
          {extraSections.map((item, index) => {
            const title = language === 'mr' ? (item.title_mr || item.title_en) : (item.title_en || item.title_mr)
            const body = language === 'mr' ? (item.body_mr || item.body_en) : (item.body_en || item.body_mr)
            const author = language === 'mr' ? (item.author_mr || item.author_en) : (item.author_en || item.author_mr)
            const mediaSrc = resolveAboutMedia(item.image_path)
            return (
              <article className="memory-video-card" key={item.id}>
                {mediaSrc && (
                  isVideoMedia(item.image_path)
                    ? <video src={mediaSrc} controls preload="metadata" playsInline />
                    : <img src={mediaSrc} alt={title} loading="lazy" />
                )}
                <div className="memory-video-card__caption">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <h3>{title}</h3>
                </div>
                {body && <p>{body}</p>}
                {author && <small>{author}</small>}
              </article>
            )
          })}
        </div>
      </section>
    )}

    {testimonials.length > 0 && <section className="memory-video-collection section" aria-label={t.feedback}>
      <div className="gallery-heading">
        <h2>{t.feedback}</h2>
        <span>{testimonials.length}</span>
      </div>
      {(
        <div className="memory-video-grid">
          {testimonials.map((item, index) => {
            const title = language === 'mr' ? (item.title_mr || item.title_en) : (item.title_en || item.title_mr)
            const body = language === 'mr' ? (item.body_mr || item.body_en) : (item.body_en || item.body_mr)
            const author = language === 'mr' ? (item.author_mr || item.author_en) : (item.author_en || item.author_mr)
            const mediaSrc = resolveAboutMedia(item.image_path)
            return (
              <article className="memory-video-card" key={item.id}>
                {mediaSrc && (
                  isVideoMedia(item.image_path)
                    ? <video src={mediaSrc} controls preload="metadata" playsInline />
                    : <img src={mediaSrc} alt={author || title} loading="lazy" />
                )}
                <div className="memory-video-card__caption">
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <h3>{title || author}</h3>
                </div>
                {body && <blockquote>{body}</blockquote>}
                {author && <strong>{author}</strong>}
              </article>
            )
          })}
        </div>
      )}
    </section>}
  </main>
}

function Contact({ language }: { language: Language }) {
  const t = content[language]
  return <main className="contact-page"><section className="contact-card">
    <div className="contact-card__brand"><Brand compact /></div><Heading kicker={t.contactKicker} title={t.contactTitle} text={t.contactText} center />
    <div className="contact-actions">
      {COMPANY.whatsapp ? <a className="button button--outline" href={`https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(t.whatsappMessage)}`} target="_blank" rel="noreferrer">{t.whatsapp}<Arrow /></a> : <span className="button button--disabled">{t.whatsapp}</span>}
      {COMPANY.phone ? <a className="button button--dark" href={`tel:${COMPANY.phone}`}>{t.call}<Arrow /></a> : <span className="button button--disabled">{t.call}</span>}
    </div>
    <div className="contact-detail"><span>{t.phone}</span><a className="contact-detail__phone" href={`tel:${COMPANY.phone}`}>{COMPANY.phoneDisplay}</a></div>
  </section></main>
}

type TripEnquiry = {
  destination: string
  customDestination: string
  month: string
  days: number
  adults: number
  children: number
  infants: number
  tripType: string
  budget: number
  name: string
  phone: string
  email: string
  whatsappUpdates: boolean
}

const emptyTripEnquiry = (): TripEnquiry => ({
  destination: '', customDestination: '', month: '', days: 7, adults: 2, children: 0, infants: 0,
  tripType: '', budget: 75000, name: '', phone: '', email: '', whatsappUpdates: true,
})

function TripPlanner({ language, onClose }: { language: Language; onClose: () => void }) {
  const branding = useContext(BrandingContext)
  const mr = language === 'mr'
  const [step, setStep] = useState(1)
  const [trip, setTrip] = useState<TripEnquiry>(emptyTripEnquiry)
  const [error, setError] = useState('')
  const dialogRef = useRef<HTMLElement>(null)
  const copy = mr ? {
    label: 'तुमचा प्रवास आखा', close: 'बंद करा', step: 'टप्पा', of: 'पैकी',
    titles: ['कुठे जायचे आहे?', 'तुमच्या प्रवासाबद्दल सांगा', 'तुमच्याशी कसे संपर्क साधू?'],
    hints: ['ठिकाण निवडा किंवा तुमची कल्पना सांगा', 'तुमच्या आवडीनुसार सहलीचे नियोजन करू', 'आमची ट्रॅव्हल टीम तुमच्याशी संपर्क करेल'],
    destination: 'पर्यटनस्थळ', exploring: 'अजून ठरवलेले नाही', other: 'किंवा ठिकाण लिहा…', month: 'प्रवासाचा महिना', days: 'दिवस',
    people: 'प्रवासी', adults: 'प्रौढ', children: 'मुले', infants: 'लहान मुले', type: 'सहलीचा प्रकार',
    types: ['जोडपे', 'कुटुंब', 'मित्र', 'एकट्याने', 'कॉर्पोरेट', 'तीर्थयात्रा'], budget: 'प्रति व्यक्ती अंदाजे बजेट',
    name: 'पूर्ण नाव', phone: 'मोबाइल नंबर', email: 'ईमेल (पर्यायी)', updates: 'WhatsApp वर सहलीचे अपडेट्स पाठवा',
    back: 'मागे', next: 'पुढे', submit: 'WhatsApp वर विनंती पाठवा', privacy: 'काही पेमेंट नाही · तुमची माहिती खाजगी राहील',
    required: 'पुढे जाण्यासाठी ठिकाण निवडा किंवा लिहा.', contactRequired: 'कृपया तुमचे नाव आणि १० अंकी मोबाइल नंबर भरा.',
    message: 'नमस्कार Arth Travels! मला सहलीचे नियोजन करायचे आहे:',
  } : {
    label: 'Plan your journey', close: 'Close trip planner', step: 'Step', of: 'of',
    titles: ['Where would you like to go?', 'Tell us about your trip', 'How can we reach you?'],
    hints: ['Choose a place or share what you have in mind', 'We’ll shape the trip around your travel style', 'Our travel team will get in touch with you'],
    destination: 'Choose a destination', exploring: 'Still exploring', other: 'Or type any destination…', month: 'Departure month', days: 'Trip length',
    people: 'Travellers', adults: 'Adults', children: 'Children', infants: 'Infants', type: 'Travel style',
    types: ['Couple', 'Family', 'Friends', 'Solo', 'Corporate', 'Pilgrimage'], budget: 'Approx. budget per person',
    name: 'Full name', phone: 'Mobile number', email: 'Email (optional)', updates: 'Send trip updates on WhatsApp',
    back: 'Back', next: 'Continue', submit: 'Send enquiry on WhatsApp', privacy: 'No payment needed · Your details stay private',
    required: 'Choose or enter a destination to continue.', contactRequired: 'Please enter your name and a 10-digit mobile number.',
    message: 'Hello Arth Travels! I’d like help planning a trip:',
  }
  const destinations = [
    { trip: domesticTrips.find(item => item.id === 'andaman'), badge: mr ? 'बेटे' : 'ISLANDS' },
    { trip: domesticTrips.find(item => item.id === 'leh-ladakh'), badge: mr ? 'हिमालय' : 'HIMALAYA' },
    { trip: domesticTrips.find(item => item.id === 'kerala-rameshwaram-madurai'), badge: mr ? 'दक्षिण भारत' : 'SOUTH INDIA' },
    { trip: internationalTrips.find(item => item.id === 'dubai'), badge: mr ? 'आंतरराष्ट्रीय' : 'INTERNATIONAL' },
    { trip: internationalTrips.find(item => item.id === 'vietnam'), badge: mr ? 'आंतरराष्ट्रीय' : 'INTERNATIONAL' },
    { trip: pilgrimageTrips.find(item => item.id === 'kashi-prayagraj-ayodhya'), badge: mr ? 'तीर्थयात्रा' : 'PILGRIMAGE' },
  ].filter((item): item is { trip: ItineraryTrip; badge: string } => Boolean(item.trip))
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    dialogRef.current?.focus()
    return () => { document.body.style.overflow = previousOverflow; window.removeEventListener('keydown', onKeyDown) }
  }, [onClose])
  const update = <K extends keyof TripEnquiry>(key: K, value: TripEnquiry[K]) => setTrip(current => ({ ...current, [key]: value }))
  const chosenDestination = trip.destination === 'custom' ? trip.customDestination.trim() : trip.destination === 'exploring' ? copy.exploring : trip.destination
  const continueStep = () => {
    if (step === 1 && !chosenDestination) { setError(copy.required); return }
    setError(''); setStep(current => Math.min(3, current + 1))
  }
  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!trip.name.trim() || !/^\d{10}$/.test(trip.phone.replace(/\D/g, ''))) { setError(copy.contactRequired); return }
    const tripDetails = [
      `• ${mr ? 'ठिकाण' : 'Destination'}: ${chosenDestination}`,
      `• ${mr ? 'प्रवासाचा महिना' : 'Departure'}: ${trip.month || (mr ? 'लवचिक' : 'Flexible')}`,
      `• ${mr ? 'कालावधी' : 'Duration'}: ${trip.days} ${mr ? 'दिवस' : 'days'}`,
    ].join('\n')
    const travellerDetails = [
      `• ${mr ? 'प्रवासी' : 'Travellers'}: ${trip.adults} ${mr ? 'प्रौढ' : 'adults'}, ${trip.children} ${mr ? 'मुले' : 'children'}, ${trip.infants} ${mr ? 'लहान मुले' : 'infants'}`,
      `• ${mr ? 'सहलीचा प्रकार' : 'Travel style'}: ${trip.tripType || (mr ? 'लवचिक' : 'Flexible')}`,
      `• ${mr ? 'अंदाजे बजेट' : 'Budget'}: ₹${trip.budget.toLocaleString('en-IN')} ${mr ? 'प्रति व्यक्ती' : 'per person'}`,
    ].join('\n')
    const contactDetails = [
      `• ${mr ? 'नाव' : 'Name'}: ${trip.name.trim()}`,
      `• ${mr ? 'मोबाइल' : 'Mobile'}: +91 ${trip.phone.replace(/\D/g, '')}`,
      ...(trip.email.trim() ? [`• Email: ${trip.email.trim()}`] : []),
      `• ${mr ? 'WhatsApp अपडेट्स' : 'WhatsApp updates'}: ${trip.whatsappUpdates ? (mr ? 'होय' : 'Yes') : (mr ? 'नाही' : 'No')}`,
    ].join('\n')
    const message = `✦ *ARTH TRAVELS — ${mr ? 'सहल चौकशी' : 'TRIP ENQUIRY'}*\n━━━━━━━━━━━━━━━━━━\n\n*${mr ? 'सहलीचा तपशील' : 'TRIP DETAILS'}*\n${tripDetails}\n\n*${mr ? 'प्रवासी आणि बजेट' : 'TRAVELLERS & BUDGET'}*\n${travellerDetails}\n\n*${mr ? 'संपर्क तपशील' : 'CONTACT DETAILS'}*\n${contactDetails}\n\n${mr ? 'कृपया योग्य प्रवास कार्यक्रम आणि खर्चाचा अंदाज पाठवा. धन्यवाद!' : 'Please suggest a suitable itinerary and share the quotation. Thank you!'}`
    window.open(`https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
    onClose()
  }
  const Counter = ({ label, field }: { label: string; field: 'adults' | 'children' | 'infants' }) => <div className="trip-planner__counter"><span>{label}</span><div><button type="button" aria-label={`Decrease ${label}`} onClick={() => update(field, Math.max(field === 'adults' ? 1 : 0, trip[field] - 1))}>−</button><output>{trip[field]}</output><button type="button" aria-label={`Increase ${label}`} onClick={() => update(field, trip[field] + 1)}>+</button></div></div>
  return <div className="trip-planner__backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
    <section className="trip-planner" role="dialog" aria-modal="true" aria-labelledby="trip-planner-title" tabIndex={-1} ref={dialogRef}>
      <aside className="trip-planner__story">
        <img src={assetUrl('assets/International/thumbnails/cambodia-vietnam.jpg')} alt="" />
        <div className="trip-planner__story-shade" />
        <div className="trip-planner__story-copy"><div className="trip-planner__brand"><img src={getPublicFile(branding.emblem)} alt="" /></div>
          <span className="trip-planner__story-kicker">{mr ? 'विचारपूर्वक प्रवास' : 'THOUGHTFUL TRAVEL, MADE PERSONAL'}</span>
          <h3>{mr ? 'तुमच्या पुढच्या प्रवासाची सुरुवात इथून.' : 'A good journey starts with what matters to you.'}</h3>
          <ol>{copy.titles.map((title, index) => <li className={step === index + 1 ? 'is-current' : step > index + 1 ? 'is-done' : ''} key={title}><span>{String(index + 1).padStart(2, '0')}</span><b>{title}</b></li>)}</ol>
          <a href={`tel:${COMPANY.phone}`}>{mr ? 'प्रवास तज्ज्ञाशी बोला' : 'Prefer to talk? Call our travel team'} <span>{COMPANY.phoneDisplay}</span></a>
        </div>
        <button className="trip-planner__close" type="button" onClick={onClose} aria-label={copy.close}>×</button>
      </aside>
      <div className="trip-planner__main">
      <div className="trip-planner__progress" aria-hidden="true"><i style={{ width: `${step / 3 * 100}%` }} /></div>
      <form className="trip-planner__body" onSubmit={submit}>
        <div className="trip-planner__step">{copy.step} {step} {copy.of} 3</div>
        <span className="trip-planner__emoji" aria-hidden="true">{['✦', '✧', '↗'][step - 1]}</span>
        <h2 id="trip-planner-title">{copy.titles[step - 1]}</h2><p className="trip-planner__hint">{copy.hints[step - 1]}</p>
        {step === 1 && <div className="trip-planner__fields">
          <label className="trip-planner__label">{copy.destination}</label>
          <div className="trip-planner__destinations">{destinations.map(({ trip: option, badge }) => <button type="button" className={trip.destination === option.en ? 'is-selected' : ''} key={option.id} onClick={() => { update('destination', option.en); setError('') }}><img src={option.thumbnail} alt="" loading="lazy" /><span className="trip-planner__destination-copy"><small>{badge}</small><b>{mr ? option.mr : option.en}</b></span></button>)}</div>
          <label className="trip-planner__exploring"><input type="checkbox" checked={trip.destination === 'exploring'} onChange={event => { update('destination', event.target.checked ? 'exploring' : ''); setError('') }} />{copy.exploring}</label>
          <label className="trip-planner__input trip-planner__custom"><span>⌖</span><input aria-label={copy.other} placeholder={copy.other} value={trip.destination === 'custom' ? trip.customDestination : ''} onFocus={() => update('destination', 'custom')} onChange={event => { update('customDestination', event.target.value); update('destination', 'custom'); setError('') }} /></label>
          <div className="trip-planner__row"><label>{copy.month}<input type="month" value={trip.month} onChange={event => update('month', event.target.value)} /></label><label>{copy.days}<span className="trip-planner__day-control"><button type="button" aria-label={mr ? 'दिवस कमी करा' : 'Decrease trip length'} onClick={() => update('days', Math.max(1, trip.days - 1))}>−</button><output>{trip.days}</output><button type="button" aria-label={mr ? 'दिवस वाढवा' : 'Increase trip length'} onClick={() => update('days', Math.min(60, trip.days + 1))}>+</button></span></label></div>
        </div>}
        {step === 2 && <div className="trip-planner__fields">
          <label className="trip-planner__label">{copy.people}</label><div className="trip-planner__counters"><Counter label={copy.adults} field="adults" /><Counter label={copy.children} field="children" /><Counter label={copy.infants} field="infants" /></div>
          <label className="trip-planner__label">{copy.type}</label><div className="trip-planner__styles">{copy.types.map((label, index) => { const type = ['Couple', 'Family', 'Friends', 'Solo', 'Corporate', 'Pilgrimage'][index]; return <button type="button" key={type} className={trip.tripType === type ? 'is-selected' : ''} onClick={() => update('tripType', type)}><span>{['♡', '⌂', '✧', '↟', '▣', '✦'][index]}</span>{label}</button> })}</div>
          <label className="trip-planner__budget">{copy.budget}<strong>₹{trip.budget >= 200000 ? '2L+' : `${Math.round(trip.budget / 1000)}K`}</strong><input type="range" min="25000" max="200000" step="5000" value={trip.budget} onChange={event => update('budget', Number(event.target.value))} /><span><small>₹25K</small><small>₹2L+</small></span></label>
        </div>}
        {step === 3 && <div className="trip-planner__fields trip-planner__contact">
          <label>{copy.name}<input autoComplete="name" required value={trip.name} onChange={event => update('name', event.target.value)} placeholder={mr ? 'तुमचे नाव' : 'Your full name'} /></label>
          <label>{copy.phone}<span className="trip-planner__phone-input"><b>🇮🇳 +91</b><input type="tel" autoComplete="tel-national" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} required value={trip.phone} onChange={event => update('phone', event.target.value.replace(/\D/g, '').slice(0, 10))} placeholder="98765 43210" /></span></label>
          <label>{copy.email}<input type="email" autoComplete="email" value={trip.email} onChange={event => update('email', event.target.value)} placeholder="you@email.com" /></label>
          <label className="trip-planner__updates"><input type="checkbox" checked={trip.whatsappUpdates} onChange={event => update('whatsappUpdates', event.target.checked)} /><span>{copy.updates}</span></label>
        </div>}
        {error && <p className="trip-planner__error" role="alert">{error}</p>}
        <div className="trip-planner__actions">{step > 1 && <button className="trip-planner__back" type="button" onClick={() => { setError(''); setStep(current => current - 1) }}>‹ {copy.back}</button>}{step < 3 ? <button className="trip-planner__next" type="button" onClick={continueStep}>{copy.next} <span>→</span></button> : <button className="trip-planner__next trip-planner__submit" type="submit">{copy.submit} <span>↗</span></button>}</div>
        {step === 3 && <p className="trip-planner__privacy">♧ {copy.privacy}</p>}
      </form>
      </div>
    </section>
  </div>
}

type MemoryView = { id: string; title_en: string; title_mr: string; video_path: string; published: boolean; sort_order: number }

function mergeManagedMemories(defaults: MemoryView[], saved: ManagedMemory[]): MemoryView[] {
  const managed = new Map(saved.map(item => [item.id, item]))
  const seen = new Set<string>()
  const output = defaults.flatMap(item => {
    seen.add(item.id)
    const replacement = managed.get(item.id)
    return replacement ? replacement.published ? [{ ...replacement }] : [] : [item]
  })
  for (const item of saved) if (item.published && !seen.has(item.id)) output.push(item)
  return output.sort((a, b) => a.sort_order - b.sort_order || a.title_en.localeCompare(b.title_en))
}

function Memories({ language, memories }: { language: Language; memories: MemoryView[] }) {
  const t = content[language], videos = memories.filter(video => video.published)
  return <main>
    <section className="page-intro memories-intro"><Heading kicker={t.memoriesKicker} title={t.memoriesTitle} text={t.memoriesText} center /></section>
    <section className="memory-video-collection section"><div className="gallery-heading"><h2>{t.videoCollection}</h2><span>{videos.length} {language === 'en' ? 'videos' : 'व्हिडिओ'}</span></div><div className="memory-video-grid">{videos.map((memory, index) => {
      const video = getPublicFile(memory.video_path)
      const title = language === 'mr' ? (memory.title_mr || memory.title_en) : memory.title_en
      return <article className="memory-video-card" key={memory.id}><video controls preload="metadata" playsInline aria-label={title}><source src={video} type="video/mp4" />{t.videoPlaceholder}</video><div className="memory-video-card__caption"><span>{String(index + 1).padStart(2, '0')}</span><h3>{title}</h3></div></article>
    })}</div></section>
  </main>
}




export default function App() {
  const [page, setPage] = useState<Page>(getPage)
  const [managedTrips, setManagedTrips] = useState<ManagedTrip[]>([])
  const [managedMemories, setManagedMemories] = useState<ManagedMemory[]>([])
  const [branding, setBranding] = useState(defaultAbout.branding)
  const [brandingReady, setBrandingReady] = useState(!supabaseReady)
  const [language, setLanguageState] = useState<Language>(getRouteLanguage)
  const [showLoader, setShowLoader] = useState(true)
  const [showTripPlanner, setShowTripPlanner] = useState(false)
  const tripSlug = getTripSlug()
  const tripCatalog = [...mergeManagedTrips(domesticTrips, managedTrips, 'domestic'), ...mergeManagedTrips(internationalTrips, managedTrips, 'international'), ...mergeManagedTrips(pilgrimageTrips, managedTrips, 'pilgrimage'), ...mergeManagedTrips([], managedTrips, 'mice')]
  const activeTrip = page === 'trip' ? tripCatalog.find(item => (item.slug || item.id) === tripSlug) : undefined
  const openTripPlanner = useCallback(() => setShowTripPlanner(true), [])
  const closeTripPlanner = useCallback(() => setShowTripPlanner(false), [])
  useEffect(() => {
    const metadata: Record<Page, { title: string; description: string }> = language === 'mr' ? {
      home: { title: 'Arth Travels | भारत आणि आंतरराष्ट्रीय सहली', description: 'Arth Travels सोबत देशांतर्गत, आंतरराष्ट्रीय, तीर्थयात्रा आणि कॉर्पोरेट सहलींचे नियोजन करा. इंग्रजी व मराठी प्रवास कार्यक्रम पाहा.' },
      destinations: { title: 'सहल आणि प्रवास कार्यक्रम | Arth Travels', description: 'भारत आणि परदेशातील पर्यटनस्थळे, देशांतर्गत सहली, आंतरराष्ट्रीय पॅकेज, तीर्थयात्रा आणि उपलब्ध प्रवास कार्यक्रम पाहा.' },
      about: { title: 'Arth Travels बद्दल | प्रवास आणि स्थानिक इतिहास', description: 'Arth Travels ची कथा जाणून घ्या—काळजीपूर्वक आखलेल्या सहली, स्थानिक वारसा आणि प्रत्येक ठिकाणामागील इतिहासासह.' },
      contact: { title: 'Arth Travels शी संपर्क साधा | पुढची सहल आखा', description: 'तुमच्या पुढच्या देशांतर्गत किंवा आंतरराष्ट्रीय सहलीसाठी Arth Travels शी फोन किंवा WhatsApp वर संपर्क साधा.' },
      memories: { title: 'प्रवासाच्या आठवणी | Arth Travels', description: 'Arth Travels च्या सहलींमधील प्रवास व्हिडिओ आणि सुंदर आठवणी पाहा.' },
      admin: { title: 'Admin | Arth Travels', description: 'Arth Travels website administration.' },
      trip: { title: activeTrip ? `${activeTrip.mr} | Arth Travels` : 'सहल सापडली नाही | Arth Travels', description: activeTrip?.descriptionMr || `${activeTrip?.mr || 'या सहली'}चे तपशील, प्रवास कार्यक्रम आणि माहिती Arth Travels सोबत पाहा.` },
    } : {
      home: { title: 'Arth Travels | India & International Tour Packages', description: 'Plan domestic, international, pilgrimage and MICE trips with Arth Travels. Explore India and overseas tour packages with thoughtful itineraries in English and Marathi.' },
      destinations: { title: 'Tour Packages & Itineraries in India and Abroad | Arth Travels', description: 'Explore domestic destinations, international tour packages, pilgrimage routes and available day-by-day itineraries from Arth Travels.' },
      about: { title: 'About Arth Travels | Thoughtful Travel & Local History', description: 'Learn about Arth Travels and its approach to thoughtful journeys, local heritage and the stories behind the places you visit.' },
      contact: { title: 'Contact Arth Travels | Plan Your Next Trip', description: 'Contact Arth Travels by phone or WhatsApp to discuss your next domestic, international, pilgrimage or corporate trip.' },
      memories: { title: 'Travel Memories | Arth Travels', description: 'Watch travel videos and browse journey memories from Arth Travels trips across India and beyond.' },
      admin: { title: 'Admin | Arth Travels', description: 'Arth Travels website administration.' },
      trip: { title: activeTrip ? ((activeTrip.slug || activeTrip.id) === 'three-sisters' ? 'Northeast India Tours | Arth Travels' : `${activeTrip.en} | Arth Travels`) : 'Tour not found | Arth Travels', description: activeTrip?.descriptionEn || `Explore the ${activeTrip?.en || 'tour'} itinerary, travel highlights and package details with Arth Travels.` },
    }
    const current = metadata[page]
    document.title = current.title
    document.documentElement.lang = language
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    description?.setAttribute('content', current.description)
    const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]')
    ogTitle?.setAttribute('content', current.title)
    const ogDescription = document.querySelector<HTMLMetaElement>('meta[property="og:description"]')
    ogDescription?.setAttribute('content', current.description)
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    const pagePath = `${language === 'mr' ? '/mr' : ''}${page === 'home' ? '/' : page === 'trip' ? `/tours/${tripSlug}/` : `/${page}/`}`
    const pageUrl = new URL(pagePath, 'https://www.arthtravels.com/').toString()
    canonical?.setAttribute('href', pageUrl)
    document.querySelector<HTMLMetaElement>('meta[property="og:url"]')?.setAttribute('content', pageUrl)
    const robots = document.querySelector<HTMLMetaElement>('meta[name="robots"]')
    if (page === 'admin') {
      const adminRobots = robots ?? document.head.appendChild(Object.assign(document.createElement('meta'), { name: 'robots' }))
      adminRobots.setAttribute('content', 'noindex, nofollow')
    } else if (robots) {
      robots.remove()
    }
  }, [page, language, tripSlug, activeTrip])
  useEffect(() => {
    const isGitHubPages = import.meta.env.BASE_URL.startsWith('/Arth-travels/')
    if (!isGitHubPages && window.location.hash.startsWith('#/')) {
      window.history.replaceState(null, '', getRouteHref(page, language))
    }
  }, [])
  useEffect(() => {
    const update = () => { const nextPage = getPage(); setPage(nextPage); setLanguageState(getRouteLanguage()); if (nextPage === 'destinations' || nextPage === 'home') setShowTripPlanner(true); window.scrollTo({ top: 0, behavior: 'smooth' }) }
    addEventListener('hashchange', update); addEventListener('popstate', update); return () => { removeEventListener('hashchange', update); removeEventListener('popstate', update) }
  }, [])
  useEffect(() => {
    const openForDestinations = () => setShowTripPlanner(true)
    window.addEventListener('arth:open-trip-planner', openForDestinations)
    return () => window.removeEventListener('arth:open-trip-planner', openForDestinations)
  }, [])
  useEffect(() => {
    if (!supabaseReady) return
    Promise.all([fetchPublishedTrips(), fetchMemories()]).then(([trips, videos]) => { setManagedTrips(trips); setManagedMemories(videos) }).catch(error => console.error('Could not load managed travel content:', error))
  }, [])
  useEffect(() => {
    let active = true
    fetchAboutContent().then(savedAbout => {
      if (active && savedAbout?.branding) setBranding({ ...defaultAbout.branding, ...savedAbout.branding })
    }).catch(error => console.error('Could not load site branding:', error))
      .finally(() => { if (active) setBrandingReady(true) })
    return () => { active = false }
  }, [])
  useEffect(() => {
    const emblemUrl = getPublicFile(branding.emblem)
    if (!emblemUrl) return
    document.querySelector<HTMLLinkElement>('link[rel="icon"]')?.setAttribute('href', emblemUrl)
    const schema = document.querySelector<HTMLScriptElement>('script[type="application/ld+json"]')
    if (schema?.textContent) {
      try {
        const data = JSON.parse(schema.textContent)
        for (const item of data['@graph'] ?? []) if (item['@type'] === 'Organization' || item['@type'] === 'TravelAgency') item.logo = emblemUrl
        schema.textContent = JSON.stringify(data)
      } catch { /* Keep the static schema when it cannot be parsed. */ }
    }
  }, [branding])
  useEffect(() => {
    const timer = window.setTimeout(() => setShowLoader(false), 1000)
    return () => window.clearTimeout(timer)
  }, [])
  useEffect(() => {
    if (page === 'admin') return
    if (page === 'destinations') { setShowTripPlanner(true); return }
    const timer = window.setTimeout(() => {
      if (getPage() !== 'admin') setShowTripPlanner(true)
    }, 1300)
    return () => window.clearTimeout(timer)
  }, [])
  const adminInitialTrips = createAdminSeed([
    { category: 'domestic', items: domesticTrips },
    { category: 'international', items: internationalTrips },
    { category: 'pilgrimage', items: pilgrimageTrips },
  ])
  const adminInitialMemories = Array.from({ length: 16 }, (_, index) => {
    const number = index + 4
    const filename = number === 5 ? '5 (1)' : String(number)
    return { id: `memory-${number}`, title_en: content.en.memoryVideoTitles[index], title_mr: content.mr.memoryVideoTitles[index], video_path: `assets/Travel memories/${filename}.mp4`, sort_order: index * 10 }
  })
  const memoriesForDisplay = mergeManagedMemories(adminInitialMemories.map(memory => ({ ...memory, video_path: `site-assets:${memory.video_path}`, published: true })), managedMemories)
  if (!brandingReady) return <div className="site-loader" role="status" aria-label="Loading site"><span className="site-loader__line" /></div>
  if (page === 'admin') return <AdminDashboard initialTrips={adminInitialTrips} initialMemories={adminInitialMemories.map(memory => ({ ...memory, video_path: `site-assets:${memory.video_path}`, published: true }))} />
  return <LanguageContext.Provider value={language}><BrandingContext.Provider value={branding}><>
    <div className="site-shell"><Header language={language} page={page} tripSlug={tripSlug} />
      {page === 'home' && <Home language={language} onPlan={openTripPlanner} />}{page === 'destinations' && <Destinations language={language} managedTrips={managedTrips} />}{page === 'trip' && (activeTrip ? <TripDetail trip={activeTrip} language={language} onPlan={openTripPlanner} /> : <main className="trip-detail-page"><h1>{language === 'mr' ? 'ही सहल सापडली नाही.' : 'We could not find that tour.'}</h1><a href={getRouteHref('destinations', language)}>{language === 'mr' ? 'सर्व सहली पाहा' : 'Explore all tours'}</a></main>)}{page === 'about' && <About language={language} />}{page === 'contact' && <Contact language={language} />}{page === 'memories' && <Memories language={language} memories={memoriesForDisplay} />}
      <Footer language={language} />
    </div>
    <button className="trip-planner-launch" type="button" onClick={openTripPlanner}><span aria-hidden="true">✦</span>{content[language].planTrip}</button>
    {showTripPlanner && <TripPlanner language={language} onClose={closeTripPlanner} />}
    {showLoader && <div className="site-loader" role="status" aria-label="Loading Arth Group"><div className="site-loader__mark"><img src={getPublicFile(branding.emblem)} alt="Arth Group emblem" /></div><img className="site-loader__wordmark" src={getPublicFile(branding.wordmark)} alt="Arth Group" /><span className="site-loader__line" /></div>}
  </></BrandingContext.Provider></LanguageContext.Provider>
}
