export type PosterItineraryDay = { day: number; title: string; description: string }

// Text transcribed from the three tour posters supplied by the client.
// Saved Supabase itineraries override these starter details.
export const posterItineraries: Record<string, { en: PosterItineraryDay[]; mr: PosterItineraryDay[] }> = {
  dubai: {
    en: [
      { day: 1, title: 'Arrival in Dubai and half-day city tour', description: 'Arrive at Sharjah Airport, transfer to the hotel and check in. Visit Dubai Frame, Museum of the Future, Jumeirah Mosque, Burj Al Arab, Jumeirah Beach, Palm Jumeirah and Atlantis. Stay in Dubai; dinner at the hotel.' },
      { day: 2, title: 'Half-day Dubai city tour', description: 'After breakfast, visit Dubai Mall, Burj Khalifa (At the Top ticket), Dubai Aquarium (underwater view), the Dubai Mall fountain show, Gold Souk and Spice Souk, with time for evening shopping. Stay in Dubai; breakfast and dinner.' },
      { day: 3, title: 'Dubai desert safari', description: 'Travel by private vehicle for dune bashing, a photo stop, camel ride and sandboarding, followed by a BBQ dinner and cultural entertainment. Stay in Dubai; breakfast and dinner.' },
      { day: 4, title: 'Shopping and leisure', description: 'Enjoy a day at leisure. Explore Dubai markets and shopping malls or visit attractions of your choice. Dinner at an Indian restaurant. Stay in Dubai; breakfast and dinner.' },
      { day: 5, title: 'Hotel check-out and departure', description: 'After breakfast, check out according to your flight time. Enjoy free time for shopping or relaxation, then transfer to Dubai Airport for your return journey.' },
    ],
    mr: [
      { day: 1, title: 'दुबई आगमन आणि अर्धदिवसीय शहरदर्शन', description: 'शारजाह विमानतळावर आगमनानंतर हॉटेलमध्ये जा आणि चेक-इन करा. दुबई फ्रेम, म्युझियम ऑफ द फ्यूचर, जुमेराह मशीद, बुर्ज अल अरब, जुमेराह बीच, पाम जुमेराह आणि अटलांटिसला भेट द्या. मुक्काम दुबई; रात्रीचे जेवण हॉटेलमध्ये.' },
      { day: 2, title: 'अर्धदिवसीय दुबई शहरदर्शन', description: 'नाश्त्यानंतर दुबई मॉल, बुर्ज खलिफा (At the Top तिकीट), दुबई अॅक्वेरियमचा अंडरवॉटर व्ह्यू, फाउंटन शो, गोल्ड सूक आणि स्पाइस सूक पाहा. संध्याकाळी खरेदीसाठी वेळ. मुक्काम दुबई; नाश्ता आणि रात्रीचे जेवण.' },
      { day: 3, title: 'दुबई डेझर्ट सफारी', description: 'खासगी वाहनाने वाळवंट सफारीला जा. ड्यून बॅशिंग, फोटो स्टॉप, उंटाची सवारी आणि सँडबोर्डिंगनंतर BBQ डिनर व सांस्कृतिक कार्यक्रमाचा आनंद घ्या. मुक्काम दुबई; नाश्ता आणि रात्रीचे जेवण.' },
      { day: 4, title: 'खरेदी आणि निवांत वेळ', description: 'दिवस आपल्या सोयीनुसार घालवा. दुबईतील बाजारपेठा, मॉल्स किंवा आवडीची आकर्षणे पाहा. भारतीय रेस्टॉरंटमध्ये रात्रीचे जेवण. मुक्काम दुबई; नाश्ता आणि रात्रीचे जेवण.' },
      { day: 5, title: 'हॉटेल चेक-आउट आणि प्रस्थान', description: 'नाश्त्यानंतर विमानाच्या वेळेनुसार चेक-आउट करा. खरेदी किंवा विश्रांतीसाठी उपलब्ध वेळेनंतर परतीच्या प्रवासासाठी दुबई विमानतळावर जा.' },
    ],
  },
  vietnam: {
    en: [
      { day: 1, title: 'Arrive in Hanoi', description: 'Arrive at Noi Bai International Airport, transfer to the hotel and relax. Explore Hanoi’s Old Quarter.' },
      { day: 2, title: 'Hanoi to Ha Long Bay', description: 'Travel to Ha Long Bay, board a cruise and enjoy the scenic limestone-island views.' },
      { day: 3, title: 'Ha Long Bay to Da Nang', description: 'Fly to Da Nang. Visit the Marble Mountains and My Khe Beach.' },
      { day: 4, title: 'Da Nang and Ba Na Hills', description: 'Take the cable car to Ba Na Hills and explore the Golden Bridge.' },
      { day: 5, title: 'Da Nang to Hoi An', description: 'Visit Hoi An’s historic old town and enjoy its lantern-lit riverside in the evening.' },
      { day: 6, title: 'Nha Trang', description: 'Fly to Nha Trang. Relax on the beaches and enjoy water activities.' },
      { day: 7, title: 'Ho Chi Minh City and departure', description: 'Explore Ho Chi Minh City and shop for souvenirs before departure.' },
    ],
    mr: [
      { day: 1, title: 'हनोई येथे आगमन', description: 'नोई बाई आंतरराष्ट्रीय विमानतळावर आगमन. हॉटेलमध्ये जा, विश्रांती घ्या आणि हनोईचा जुना भाग पाहा.' },
      { day: 2, title: 'हनोई ते हा लॉन्ग बे', description: 'हा लॉन्ग बे येथे जाऊन क्रूझमध्ये सहभागी व्हा आणि चुनखडीच्या बेटांचे निसर्गरम्य दृश्य पाहा.' },
      { day: 3, title: 'हा लॉन्ग बे ते दा नांग', description: 'दा नांगला विमानप्रवास करा. मार्बल माउंटन्स आणि माय खे बीचला भेट द्या.' },
      { day: 4, title: 'दा नांग आणि बा ना हिल्स', description: 'केबल कारने बा ना हिल्सला जा आणि गोल्डन ब्रिज पाहा.' },
      { day: 5, title: 'दा नांग ते होई आन', description: 'होई आनचा ऐतिहासिक जुना भाग पाहा आणि संध्याकाळी कंदिलांनी उजळलेल्या नदीकाठाचा आनंद घ्या.' },
      { day: 6, title: 'न्हा त्रांग', description: 'न्हा त्रांगला विमानप्रवास करा. समुद्रकिनाऱ्यावर आराम करा आणि जलक्रीडांचा आनंद घ्या.' },
      { day: 7, title: 'हो ची मिन्ह सिटी आणि प्रस्थान', description: 'हो ची मिन्ह सिटी पाहा आणि प्रस्थानापूर्वी स्मृतिचिन्हांची खरेदी करा.' },
    ],
  },
  'singapore-malaysia-short': {
    en: [
      { day: 1, title: 'Arrive in Singapore', description: 'Arrive at Changi International Airport, transfer to the hotel, relax and explore the Old Quarter.' },
      { day: 2, title: 'Gardens by the Bay and Sentosa', description: 'Visit the Flower Dome and Cloud Forest, see the Wings of Time show at 7:40 PM and enjoy the Madame Tussauds 4-in-1 experience.' },
      { day: 3, title: 'Universal Studios Singapore', description: 'Spend the day at Universal Studios Singapore, then visit MBS after 5 PM on Sentosa Island.' },
      { day: 4, title: 'Singapore’s ethnic districts', description: 'Explore Chinatown, Little India, Arab Street and Merlion Park, followed by a scenic waterfront cruise.' },
      { day: 5, title: 'Sentosa Island', description: 'Take a cable car ride to Sentosa and enjoy the Skyline Luge and beach activities.' },
      { day: 6, title: 'Departure from Singapore', description: 'Transfer to the airport and fly home. The supplied poster also mentions the KL Tower Observation Deck; confirm this stop with the travel team before booking.' },
    ],
    mr: [
      { day: 1, title: 'सिंगापूर येथे आगमन', description: 'चांगी आंतरराष्ट्रीय विमानतळावर आगमन, हॉटेलमध्ये बदली, विश्रांती आणि जुन्या भागात फेरफटका.' },
      { day: 2, title: 'गार्डन्स बाय द बे आणि सेंटोसा', description: 'फ्लॉवर डोम आणि क्लाउड फॉरेस्ट पाहा. रात्री ७:४० वाजताचा Wings of Time शो आणि मॅडम तुसादचा 4-in-1 अनुभव घ्या.' },
      { day: 3, title: 'युनिव्हर्सल स्टुडिओज सिंगापूर', description: 'युनिव्हर्सल स्टुडिओज सिंगापूरमध्ये दिवस घालवा. संध्याकाळी ५ नंतर सेंटोसावरील MBS ला भेट द्या.' },
      { day: 4, title: 'सिंगापूरचे सांस्कृतिक परिसर', description: 'चायनाटाउन, लिटल इंडिया, अरब स्ट्रीट आणि मेरलायन पार्क पाहा; त्यानंतर वॉटरफ्रंट क्रूझचा आनंद घ्या.' },
      { day: 5, title: 'सेंटोसा बेट', description: 'केबल कारने सेंटोसाला जा आणि Skyline Luge तसेच समुद्रकिनाऱ्यावरील उपक्रमांचा आनंद घ्या.' },
      { day: 6, title: 'सिंगापूरहून प्रस्थान', description: 'विमानतळावर बदली करून घरी परतण्याचे उड्डाण घ्या. दिलेल्या पोस्टरमध्ये KL Tower Observation Deck चाही उल्लेख आहे; बुकिंगपूर्वी हा थांबा टीमकडून निश्चित करा.' },
    ],
  },
}
