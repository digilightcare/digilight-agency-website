/* Solar industry config for the Digilight Site Engine.
   To make this a real client's site: change `business` and the installer's own `solar` prices, remove the
   showcase bar in index.html, add the client's own photos and reviews, and drop the noindex tag.
   Never publish certifications, registrations, reviews or numbers the client cannot prove. */
window.SITE = {
  industry: "solar",
  defaultTier: "premium",
  langMinTier: "pro",      /* Hindi/English switch is part of the Premium level and above */
  business: {
    name: "Helio Rooftop",                       /* fictional sample business */
    city: "Meerut",
    phone: "+919548838588",                      /* demo: Digilight India's public line */
    phoneText: "+91 95488 38588 (Digilight demo line)",
    whatsapp: "919548838588"
  },
  /* Calculation settings. Sources and dates are in the "How we calculate" note on the page. */
  solar: {
    tariff: 7,              /* assumed ₹ per unit */
    energyShare: 0.85,      /* part of the bill that is energy charges */
    unitsPerKwDay: 4,       /* typical Indian rooftop yield, about 120 units per kW a month */
    panelWatt: 540,
    areaPerKwM2: 10,        /* planning figure in government rooftop-solar FAQs */
    pricePerKwLow: 55000,   /* sample installer price; every client sets their own */
    pricePerKwHigh: 65000,
    stateTopUpPerKw: 15000, stateTopUpMaxKw: 2,   /* UP, reported; confirm before use */
    minKw: 1, maxKw: 10
  },
  libs: {
    gsap: "https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/gsap.min.js",
    scrollTrigger: "https://cdn.jsdelivr.net/npm/gsap@3.14.2/dist/ScrollTrigger.min.js",
    story: "story.js",
    scene: "rooftop3d.js"
  },

  /* Text built by scripts (numbers are filled in at run time) */
  text: {
    en: {
      waHello: "Hi {name}, I want to know about rooftop solar for my home.",
      leadIntro: "Hi {name}, I would like a free site visit for rooftop solar.",
      planLine: "My planner estimate: {kw} kW, {panels} panels, bill about {bill} a month ({type}).",
      typeHome: "home", typeShop: "shop / office",
      errRequired: "Please fill this in.", errPhone: "Please enter a 10-digit mobile number.",
      notShop: "Not for shops and offices",
      roofCap: "Your roof fits about {kw} kW, so the plan is sized to your roof.",
      roofSmall: "That roof is smaller than one 1 kW system needs (about 108 sq ft). We will check it at the site visit.",
      about: "about {v}", years: "about {n} years", month: "{v}/mo", sqft: "{n} sq ft", units: "{n} units",
      meterNote: "A clear day for a {kw} kW system: about {u} units.",
      genNow: "{v} kW",
      rpPanelsN: "{n} panels of 540 W",
      rpMsgNone: "No panel place stays clear of winter shadow with this layout. Try moving the tank or stair room, or ask us about a raised frame.",
      rpMsgOk: "Good news: the {need} kW your bill needs fits in the shade-free part of this roof.",
      rpMsgShort: "Your bill suggests {need} kW, but about {kw} kW fits clear of winter shadow. A higher frame or moving the tank can help; we check this on the roof visit.",
      rpShaded: "{n} places are left empty because of winter shadow.", rpShaded1: "1 place is left empty because of winter shadow.",
      rpMumtyAria: "Stair room. Drag it, or use the arrow keys to move it.", rpTankAria: "Water tank. Drag it, or use the arrow keys to move it.",
      rpMumtyShort: "Stairs", rpTankShort: "Tank", rpNorth: "N", rpYes: "yes", rpNo: "no",
      rpLeadLine: "Roof sketch: {L} x {D} ft, stair room {m}, water tank {t}; about {kw} kW ({n} panels) fits clear of winter shadow.",
      rpCardSub: "Rooftop solar plan (estimate)",
      rpCardFit: "{n} panels fit clear of winter shadow on a {L} x {D} ft roof",
      rpCardNeed: "A bill of {bill} a month suggests {kw} kW",
      rpCardNote: "A planning sketch from the website, based on average figures and winter sun positions. The installer confirms the layout and price after seeing the roof.",
      rpShareText: "Our rooftop solar plan: about {kw} kW. Please have a look.",
      rpSaved: "The plan picture is saved. Send it on WhatsApp from your downloads or gallery.",
      result: ""
    },
    hi: {
      waHello: "नमस्ते {name}, मुझे अपने घर के लिए रूफ़टॉप सोलर की जानकारी चाहिए।",
      leadIntro: "नमस्ते {name}, मुझे रूफ़टॉप सोलर के लिए मुफ़्त साइट विज़िट चाहिए।",
      planLine: "मेरे प्लानर का अनुमान: {kw} किलोवाट, {panels} पैनल, बिल लगभग {bill} महीना ({type})।",
      typeHome: "घर", typeShop: "दुकान / ऑफ़िस",
      errRequired: "कृपया यह भरिए।", errPhone: "कृपया 10 अंकों का मोबाइल नंबर लिखिए।",
      notShop: "दुकान/ऑफ़िस पर लागू नहीं",
      roofCap: "आपकी छत पर लगभग {kw} किलोवाट आ सकता है, इसलिए प्लान छत के हिसाब से रखा गया है।",
      roofSmall: "यह छत 1 किलोवाट के लिए ज़रूरी जगह (लगभग 108 स्क्वेयर फ़ुट) से छोटी है। साइट विज़िट पर हम इसे जाँचेंगे।",
      about: "लगभग {v}", years: "लगभग {n} साल", month: "{v}/महीना", sqft: "{n} स्क्वेयर फ़ुट", units: "{n} यूनिट",
      meterNote: "{kw} किलोवाट सिस्टम से साफ़ धूप वाले दिन: लगभग {u} यूनिट।",
      genNow: "{v} किलोवाट",
      rpPanelsN: "540 वॉट के {n} पैनल",
      rpMsgNone: "इस लेआउट में कोई भी जगह सर्दियों की छाया से खाली नहीं बचती। टंकी या सीढ़ी का कमरा खिसकाकर देखिए, या ऊँचे स्ट्रक्चर के बारे में पूछिए।",
      rpMsgOk: "अच्छी ख़बर: आपके बिल के हिसाब से ज़रूरी {need} किलोवाट इस छत के छाया-रहित हिस्से में आ जाता है।",
      rpMsgShort: "आपके बिल के हिसाब से {need} किलोवाट चाहिए, पर सर्दियों की छाया से बचकर लगभग {kw} किलोवाट ही आता है। ऊँचा स्ट्रक्चर या टंकी की जगह बदलने से मदद मिल सकती है; छत देखकर हम पक्का करेंगे।",
      rpShaded: "सर्दियों की छाया की वजह से {n} जगहें खाली छोड़ी गईं।", rpShaded1: "सर्दियों की छाया की वजह से 1 जगह खाली छोड़ी गई।",
      rpMumtyAria: "सीढ़ी का कमरा। खिसकाने के लिए खींचिए या ऐरो की दबाइए।", rpTankAria: "पानी की टंकी। खिसकाने के लिए खींचिए या ऐरो की दबाइए।",
      rpMumtyShort: "सीढ़ी", rpTankShort: "टंकी", rpNorth: "उ", rpYes: "है", rpNo: "नहीं",
      rpLeadLine: "छत का ख़ाका: {L} x {D} फ़ुट, सीढ़ी का कमरा {m}, पानी की टंकी {t}; सर्दियों की छाया से बचकर लगभग {kw} किलोवाट ({n} पैनल)।",
      rpCardSub: "रूफ़टॉप सोलर प्लान (अनुमान)",
      rpCardFit: "{L} x {D} फ़ुट की छत पर, सर्दियों की छाया से बचकर {n} पैनल",
      rpCardNeed: "{bill} महीने के बिल पर {kw} किलोवाट का सुझाव",
      rpCardNote: "वेबसाइट से बना प्लान, औसत आंकड़ों और सर्दियों में सूरज की स्थिति पर आधारित। लेआउट और दाम इंस्टॉलर छत देखकर पक्का करता है।",
      rpShareText: "हमारा रूफ़टॉप सोलर प्लान: लगभग {kw} किलोवाट। एक बार देखिए।",
      rpSaved: "प्लान की फ़ोटो सेव हो गई है। डाउनलोड या गैलरी से व्हाट्सऐप पर भेजिए।"
    }
  },

  /* Hindi narration, written for the ear and checked with a listening test (the PC's audio was recorded and run
     through Hindi speech recognition). Rules learnt on 3 Dec 2026 with "Google हिन्दी" and "Microsoft Swara":
     1. No sentence ends in "है" or "हैं": the voice weakens the last syllable, and it was heard as "हो" or "हैं".
        Keep "है" in the middle ("...आता है, इसलिए ...") or end on another verb (रहेगा, मिलेगी, होगा).
     2. Numbers as Hindi words (DL.hiWords); digits with Indian commas were misread.
     3. Avoid words that were misheard: "साठ" (heard as "सात"), "क़दम" ("कम"), "दाम" ("दम"), "प्लानर" ("प्लेनेट"),
        "साइट विज़िट" ("सहित"), brand names. Plain Hindi ("छत देखने के बाद") works better than jargon.
     Read by the visitor's own device voice; recorded clips can replace any item via voice.clips */
  voice: {
    clips: {},
    tour: ["hero", "plan", "subsidy", "process", "enquire"],
    script: {
      hero: "नमस्ते, और रूफ़टॉप सोलर की इस सैंपल वेबसाइट पर आपका हार्दिक स्वागत। ऊपर वाला स्लाइडर अपने महीने के बिजली बिल पर लाइए। आपकी छत के लिए सही सोलर सिस्टम का साइज़ तुरंत दिख जाएगा।",
      plan: "यहाँ घर या दुकान चुनिए, और अपना बिजली बिल डालिए। चाहें तो छत की खाली जगह भी लिखिए। आपको सिस्टम का साइज़, पैनलों की गिनती, हर महीने की अनुमानित बचत, और सब्सिडी के बाद का ख़र्च दिखेगा। यह एक अनुमान है, पक्की क़ीमत छत देखने के बाद, लिखित कोटेशन में मिलेगी।",
      subsidy: "पीएम सूर्य घर योजना में, घरों को केंद्र सरकार से सब्सिडी मिलती है, सीधे बैंक खाते में। हर किलोवाट पर तीस हज़ार रुपये, दो किलोवाट तक। तीन किलोवाट या उससे बड़े सिस्टम पर, सब्सिडी अठहत्तर हज़ार रुपये तक मिलेगी। पहले पूरी क़ीमत आपको देनी होगी। सिस्टम लगने, नेट मीटर लगने और जाँच पूरी होने के बाद, सब्सिडी आपके खाते में आएगी। दुकान और ऑफ़िस पर यह सब्सिडी नहीं मिलती।",
      process: "पूरा काम, इन आसान चरणों में होगा। पहले, छत की मुफ़्त जाँच। फिर, लिखित कोटेशन। फिर, पोर्टल पर आवेदन। फिर, सिस्टम की फ़िटिंग। फिर, नेट मीटर। और आख़िर में, सब्सिडी और सर्विस। हर चरण पर, हम आपको बताते हैं कि आगे क्या होगा।",
      enquire: "मुफ़्त जाँच के लिए, नीचे अपना नाम, मोबाइल नंबर और इलाका लिखिए, और व्हाट्सऐप पर भेजिए। आपकी बचत का हिसाब, संदेश में अपने आप जुड़ जाएगा।"
    },
    /* {bill} {kw} {panels} {save} {cfa} {net} arrive as Hindi words (DL.hiWords), already rounded for speech */
    result: {
      home: "आपका बिजली बिल हर महीने लगभग {bill} रुपये आता है, इसलिए लगभग {kw} किलोवाट का सिस्टम ठीक रहेगा। इसमें करीब {panels} पैनल लगेंगे। अनुमान के हिसाब से, हर महीने लगभग {save} रुपये बचेंगे। केंद्र सरकार से {cfa} रुपये की सब्सिडी मिलेगी। सब्सिडी के बाद, आपका ख़र्च लगभग {net} रुपये आएगा। यह एक अनुमान है, पक्की क़ीमत छत देखने के बाद ही तय होगी।",
      shop: "आपका बिजली बिल हर महीने लगभग {bill} रुपये आता है, इसलिए लगभग {kw} किलोवाट का सिस्टम ठीक रहेगा। इसमें करीब {panels} पैनल लगेंगे। अनुमान के हिसाब से, हर महीने लगभग {save} रुपये बचेंगे। दुकान और ऑफ़िस पर घरेलू सब्सिडी नहीं मिलती। अनुमानित ख़र्च लगभग {net} रुपये आएगा। यह एक अनुमान है, पक्की क़ीमत छत देखने के बाद ही तय होगी।"
    }
  },

  /* Hindi versions of every data-t text on the page (English lives in the HTML) */
  i18n: { hi: {
    skip: "सीधे जानकारी पर जाइए",
    barA: "डिजिलाइट इंडिया की सैंपल वेबसाइट।", barB: "“हेलियो रूफ़टॉप” एक काल्पनिक बिज़नेस है।", barC: "अपने बिज़नेस के लिए बनवाइए",
    tBasic: "बेसिक", tPro: "प्रीमियम", tPrem: "रूफ़ प्लानर", tPremPrice: "क़ीमत पूछिए",
    brandSub: "रूफ़टॉप सोलर · मेरठ",
    navPlan: "बचत", navSub: "सब्सिडी", navPro: "प्रक्रिया", navFaq: "सवाल-जवाब",
    heroEye: "रूफ़टॉप सोलर · मेरठ, गाज़ियाबाद, हापुड़, मुज़फ़्फ़रनगर",
    h1: "अपनी छत को बनाइए अपना बिजलीघर।",
    heroLead: "स्लाइडर को अपने महीने के बिजली बिल पर लाइए। सिस्टम का साइज़, पीएम सूर्य घर सब्सिडी और अनुमानित ख़र्च देखिए। फिर व्हाट्सऐप पर सही कोटेशन लीजिए।",
    billLab: "आपका महीने का बिजली बिल", billHint: "खींचिए, या ऐरो की दबाइए। ₹500 से ₹15,000 तक।",
    chipKw: "सुझाया गया साइज़", chipPanels: "पैनल", chipSub: "केंद्र की सब्सिडी",
    ctaPlan: "पूरा अनुमान देखिए", ctaWa: "व्हाट्सऐप कीजिए",
    vTour: "पूरी वेबसाइट हिंदी में सुनिए", vListen: "हिंदी में सुनिए", vResult: "मेरा नतीजा हिंदी में सुनिए",
    svgNote: "चित्रण। असली लेआउट साइट विज़िट के बाद तय होता है।",
    playDay: "एक दिन चलाइए", timeLab: "दिन का समय", genNow: "अभी बन रही बिजली, अंदाज़न:",
    sceneCap: "एक आम फ़्लैट-छत वाले घर का 3D चित्रण। घुमाने के लिए खींचिए या बटन दबाइए। पैनल का लेआउट सिर्फ़ अंदाज़े के लिए है।",
    planEye: "बचत प्लानर", planH: "आपकी छत का हिसाब, 30 सेकंड में।",
    planLead: "ये अनुमान औसत आंकड़ों पर आधारित हैं। सही दाम मुफ़्त साइट विज़िट के बाद मिलेगा।",
    typeLab: "कनेक्शन का प्रकार", typeHome: "घर", typeShop: "दुकान / ऑफ़िस",
    roofLab: "छाया-रहित छत की जगह (वैकल्पिक)", roofHint: "स्क्वेयर फ़ुट में। न पता हो तो खाली छोड़िए।",
    stateLab: "यूपी राज्य की अतिरिक्त सब्सिडी जोड़ें (बताई गई राशि ₹15,000 प्रति किलोवाट, 2 किलोवाट तक; आवेदन के समय पुष्टि ज़रूरी)",
    oKw: "सुझाया गया सिस्टम", oSave: "हर महीने अनुमानित बचत", oPanels: "सोलर पैनल (हर एक 540 वॉट)", oArea: "ज़रूरी छत की जगह",
    oUnits: "हर महीने बनने वाली यूनिट", oPrice: "सिस्टम का अनुमानित दाम", oCfa: "केंद्र की सब्सिडी (पीएम सूर्य घर)",
    oState: "यूपी राज्य टॉप-अप (पुष्टि ज़रूरी)", oNet: "सब्सिडी के बाद आपका अनुमानित ख़र्च", oPay: "लागत वसूली का अनुमान",
    ctaQuote: "मुझे सही कोटेशन भेजिए", howSum: "हिसाब कैसे लगाया",
    howTxt: "₹7 प्रति यूनिट। बिल का 85% हिस्सा बिजली की खपत का है; फ़िक्स्ड चार्ज बना रहता है। लगभग 4 यूनिट प्रति किलोवाट प्रति दिन (करीब 120 यूनिट महीना; मौसम, छाया और धूल से बदलता है)। हर किलोवाट के लिए लगभग 10 वर्ग मीटर (108 स्क्वेयर फ़ुट) छाया-रहित छत, जो सरकारी रूफ़टॉप सोलर FAQ में दिया गया योजना का आंकड़ा है। 540 वॉट के पैनल। इंस्टॉलर का दाम ₹55,000 से ₹65,000 प्रति किलोवाट (सैंपल आंकड़ा; हर इंस्टॉलर अपना दाम तय करता है)। सब्सिडी की दरें pmsuryaghar.gov.in से, 3 दिसंबर 2026 को जाँची गईं। पहले पूरा दाम देना होता है; सब्सिडी इंस्टॉलेशन और जाँच के बाद बैंक खाते में आती है।",
    dayEye: "आपकी छत पर एक दिन", dayH: "काम सूरज करता है, हिसाब मीटर रखता है।", meterLab: "आज बनी यूनिट, अनुमान",
    d1h: "सुबह: पैनल जागते हैं", d1p: "शुरुआत में बिजली कम बनती है, सूरज चढ़ने के साथ बढ़ती है।",
    d2h: "दोपहर: सबसे ज़्यादा बिजली", d2p: "घर पहले सोलर की बिजली इस्तेमाल करता है। बची हुई यूनिट नेट मीटर से ग्रिड में जाती हैं।",
    d3h: "शाम: ग्रिड से बिजली", d3p: "रात में ग्रिड की बिजली चलती है। ग्रिड को भेजी गई यूनिट आपकी बिजली कंपनी के नियमों के हिसाब से बिल में एडजस्ट होती हैं।",
    subEye: "पीएम सूर्य घर: मुफ़्त बिजली योजना", subH: "आपको कितनी सब्सिडी मिल सकती है",
    subLead: "घरेलू कनेक्शन वाले घरों के लिए। ये केंद्र सरकार की राशियाँ हैं, जो सरकारी पोर्टल पर दी गई हैं।",
    sizeTh: "सिस्टम का साइज़", cfaTh: "केंद्र की सब्सिडी", kw3: "3 किलोवाट या ज़्यादा", max78: "₹78,000 (अधिकतम)",
    subSrc: "स्रोत: pmsuryaghar.gov.in (पहले 2 किलोवाट पर ₹30,000 प्रति किलोवाट, तीसरे किलोवाट पर ₹18,000, अधिकतम ₹78,000)। 3 दिसंबर 2026 को जाँचा गया।",
    s1h: "कौन आवेदन कर सकता है", s1p: "जिस घर का अपना बिजली कनेक्शन और सही छत हो, और जो राष्ट्रीय पोर्टल पर रजिस्टर्ड वेंडर से सिस्टम लगवाए।",
    s2h: "पैसा कैसे मिलता है", s2p: "सिस्टम का दाम आप देते हैं। इंस्टॉलेशन, नेट मीटर और जाँच के बाद सब्सिडी आपके बैंक खाते में आती है।",
    s3h: "यूपी राज्य टॉप-अप", s3p: "उत्तर प्रदेश ने घरों के लिए अतिरिक्त राशि दी है (बताई गई राशि ₹15,000 प्रति किलोवाट, 2 किलोवाट तक)। आवेदन के समय यह चालू है या नहीं, हम जाँचकर लिखित में बताते हैं।",
    s4h: "दुकान और ऑफ़िस", s4p: "घरेलू सब्सिडी लागू नहीं होती। फिर भी कम बिल से सोलर का पैसा वसूल होता है।",
    proEye: "पूछताछ से बचत तक", proH: "छह साफ़ कदम। आपको हमेशा पता रहता है कि आगे क्या होगा।",
    p1h: "मुफ़्त साइट विज़िट", p1p: "हम आपकी छत, छाया, लोड और पिछले बिल देखकर साइज़ सुझाते हैं।",
    p2h: "लिखित कोटेशन", p2p: "पैनल और इन्वर्टर के ब्रांड, स्ट्रक्चर, वारंटी और पूरा दाम, लिखित में।",
    p3h: "पोर्टल पर आवेदन", p3p: "पीएम सूर्य घर पोर्टल पर रजिस्ट्रेशन और हमें वेंडर चुनने में हम मदद करते हैं।",
    p4h: "इंस्टॉलेशन", p4p: "साइज़ और स्ट्रक्चर के हिसाब से आम तौर पर एक से तीन दिन।",
    p5h: "नेट मीटर", p5p: "बिजली कंपनी के साथ नेट मीटरिंग के कागज़ात में हम मदद करते हैं।",
    p6h: "सब्सिडी और सर्विस", p6p: "जाँच के बाद सब्सिडी आपके खाते में आती है। सर्विस के लिए हम हमेशा उपलब्ध रहते हैं।",
    proofEye: "वादे नहीं, सबूत", proofH: "सिर्फ़ असली फ़ोटो और असली रिव्यू।",
    proofP: "किसी क्लाइंट की वेबसाइट पर यहाँ उनकी अपनी इंस्टॉलेशन फ़ोटो, गूगल रिव्यू और रजिस्ट्रेशन की जानकारी दिखती है। इस सैंपल में यह जगह जानबूझकर खाली है: हम कभी नकली ग्राहक, रिव्यू या आंकड़े नहीं बनाते।",
    faqEye: "लोग जो पूछते हैं", faqH: "रूफ़टॉप सोलर: सवाल-जवाब",
    f1q: "मुझे छत पर कितनी जगह चाहिए?", f1a: "हर किलोवाट के लिए लगभग 10 वर्ग मीटर (करीब 108 स्क्वेयर फ़ुट) छाया-रहित छत मानकर चलिए। यह सरकारी रूफ़टॉप सोलर FAQ में दिया गया आंकड़ा है। 3 किलोवाट के लिए करीब 300 से 330 स्क्वेयर फ़ुट। साइट विज़िट पर हम पक्का करते हैं।",
    f2q: "क्या बिजली कटने पर सोलर चलेगा?", f2a: "आम ऑन-ग्रिड सिस्टम ग्रिड की बिजली जाने पर बंद हो जाता है, ताकि लाइन पर काम करने वाले सुरक्षित रहें। कटौती में बैकअप चाहिए तो बैटरी वाले हाइब्रिड सिस्टम के बारे में पूछिए; उसका दाम ज़्यादा होता है।",
    f3q: "क्या पहले पूरा दाम देना होता है?", f3a: "हाँ। पीएम सूर्य घर में सब्सिडी इंस्टॉलेशन, नेट मीटरिंग और जाँच के बाद बैंक खाते में आती है। कुछ बैंक सोलर लोन देते हैं; हमसे पूछिए।",
    f4q: "कितना समय लगता है?", f4a: "इंस्टॉलेशन आम तौर पर एक से तीन दिन का होता है। पोर्टल की मंज़ूरी, नेट मीटर और जाँच बिजली कंपनी पर निर्भर है और इसमें कुछ हफ़्ते लग सकते हैं। हर कदम पर हम आपको स्थिति बताते हैं।",
    f5q: "रखरखाव क्या करना होता है?", f5a: "हर दो से चार हफ़्ते में पैनल को सादे पानी से साफ़ कीजिए, धूल वाले महीनों में ज़्यादा बार। साल में एक बार इन्वर्टर और वायरिंग की जाँच करवाइए।",
    f6q: "क्या प्लानर का नतीजा कोटेशन है?", f6a: "नहीं। यह औसत आंकड़ों पर आधारित अनुमान है। असली दाम छत के प्रकार, ऊँचाई, स्ट्रक्चर, वायरिंग और आपके चुने ब्रांड पर निर्भर करता है। लिखित कोटेशन साइट विज़िट के बाद मिलता है।",
    enqEye: "मुफ़्त साइट विज़िट", enqH: "अपने घर के बारे में बताइए। हम व्हाट्सऐप पर जवाब देंगे।",
    enqLead: "आपके प्लानर का नतीजा संदेश में अपने आप जुड़ जाता है, ताकि हम पहली बार में ही काम का जवाब दे सकें।",
    callBtn: "कॉल कीजिए", fName: "आपका नाम *", fPhone: "मोबाइल नंबर *", fArea: "इलाका और शहर *", fRoof: "छत का प्रकार",
    optPick: "चुनिए", optRcc: "पक्की फ़्लैट छत (RCC)", optTin: "टीन या शीट की छत", optOther: "कुछ और / पता नहीं",
    fTime: "कॉल का सही समय", optAny: "कभी भी", optMor: "सुबह", optAft: "दोपहर", optEve: "शाम",
    sendWa: "व्हाट्सऐप पर भेजिए", doneMsg: "आपकी जानकारी के साथ व्हाट्सऐप खुल गया है। वहाँ भेजें दबाइए।",
    privacy: "इस वेबसाइट पर कुछ भी सेव नहीं होता। आपकी जानकारी सिर्फ़ उसी व्हाट्सऐप संदेश में जाती है जिसे आप भेजना चुनते हैं।",
    footA: "एक सैंपल बिज़नेस। दिखाए गए इलाके: मेरठ, गाज़ियाबाद, हापुड़, मुज़फ़्फ़रनगर।",
    footB: "वेबसाइट: <a href=\"https://digilightindia.com/solar-installer-website.html\">डिजिलाइट इंडिया</a>। यह पेज एक डेमो है; बिज़नेस, प्रति किलोवाट दाम और फ़ोन लाइन सैंपल हैं।",
    rpEye: "रूफ़ प्लानर", rpH: "अपनी छत बनाइए। सर्दियों की छाया हम जाँचेंगे।",
    rpLead: "सर्दियों में सूरज नीचे रहता है, और सीढ़ी का कमरा और पानी की टंकी लंबी छाया डालते हैं। छाया में पैनल कम बिजली बनाते हैं। अपनी छत का साइज़ डालिए, इन्हें असली जगह पर रखिए, और देखिए कि छाया-रहित हिस्से में कितने पैनल आते हैं।",
    rpLgOk: "पैनल, छाया से खाली", rpLgSh: "सर्दियों में छाया, जगह खाली छोड़ी", rpLgDk: "नीचे चुने समय की छाया",
    rpTimeLab: "21 दिसंबर को छाया, समय", rpPlotLab: "प्लॉट का साइज़", rpG50: "50 गज", rpG100: "100 गज", rpG150: "150 गज", rpG200: "200 गज",
    rpLLab: "छत, पूरब से पश्चिम (फ़ुट)", rpDLab: "छत, उत्तर से दक्षिण (फ़ुट)", rpMumtyLab: "छत पर सीढ़ी का कमरा", rpTankLab: "स्टैंड पर पानी की टंकी",
    rpDragHint: "ड्रॉइंग पर सीढ़ी का कमरा और टंकी खींचकर उनकी असली जगह पर रखिए। कीबोर्ड पर, एक को चुनकर ऐरो की दबाइए।",
    rpFitLab: "छाया से बचकर आता है", rpNeedLab: "आपके बिल का सुझाव", rpShareBtn: "यह प्लान परिवार को भेजिए", rpAsk: "छत देखने के लिए बुलाइए",
    rpHowSum: "छाया कैसे जाँची",
    rpHowTxt: "मेरठ में 21 दिसंबर (साल की सबसे लंबी छाया वाला दिन) को सुबह 10 से दोपहर 3 बजे तक (बिजली बनने के मुख्य घंटे), हर आधे घंटे पर सूरज की स्थिति। अगर किसी भी समय सीढ़ी के कमरे, टंकी या मुंडेर (0.9 मीटर) की छाया किसी जगह को छूती है, तो वहाँ पैनल नहीं रखा जाता। पैनल: 540 वॉट, 2.28 × 1.13 मीटर, 20° झुके हुए, ऊँचे स्ट्रक्चर पर जिसका निचला किनारा छत से 1 मीटर ऊपर; कतारों के बीच इतनी दूरी कि वे एक-दूसरे पर छाया न डालें; मुंडेर के साथ 0.6 मीटर रास्ता। यह योजना के लिए ख़ाका है। असली लेआउट इंस्टॉलर छत देखकर तय करता है।",
    rotL: "बाएँ घुमाइए", rotR: "दाएँ घुमाइए", roofPh: "जैसे 400", areaPh: "जैसे शास्त्री नगर, मेरठ"
  } }
};
