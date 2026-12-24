export type Language = 'en' | 'ne';

export interface LocalizedText {
  en: string;
  ne: string;
}

export interface PoemEntry {
  heading: LocalizedText;
  stanzas: {
    en: string[][];
    ne: string[][];
  };
}

export interface GiftItem {
  id: number;
  slug: string;
  position: [number, number, number];
  rotationY: number;
  dimensions: [number, number, number]; // width, height, depth
  lidHeight: number;
  wrapColor: string;
  wrapStyle: 'velvet' | 'linen' | 'silk-gold' | 'emerald-velvet' | 'burgundy-satin' | 'parchment';
  ribbonColor: string;
  ribbonMetalness: number;
  sealColor?: string;
  kicker: LocalizedText;
  title: LocalizedText;
  paragraphs?: {
    en: string[];
    ne: string[];
  };
  poemSectionTitle?: LocalizedText;
  stanzas?: {
    en: string[][];
    ne: string[][];
  };
  poems?: PoemEntry[];
  signature?: LocalizedText;
  isEyesGift?: boolean;
  isCoffee?: boolean;
}

export const UI_COPY = {
  heroTitleTop: {
    en: 'MERRY CHRISTMAS',
    ne: 'मेरी क्रिसमस',
  },
  heroTitleName: {
    en: 'SWOSTIKA',
    ne: 'स्वस्तिका',
  },
  close: {
    en: 'Close',
    ne: 'बन्द गर्नुहोस्',
  },
  replayJourney: {
    en: 'Replay journey',
    ne: 'यात्रा फेरि हेर्नुहोस्',
  },
  webglFallback: {
    en: '3D view is unavailable in this browser.',
    ne: 'यो ब्राउजरमा थ्रीडी दृश्य उपलब्ध छैन।',
  },
  coffeeExact: {
    en: [
      'Maybe someday, when you have a little free time, we could share a cup of coffee together.',
      'No hurry. No pressure. Just a little conversation, a warm cup of coffee, and a beautiful moment.',
    ],
    ne: [
      'कहिल्यै समय मिल्यो भने, एक कप कफी सँगै पिउने फुर्सद निकालौँ न।',
      'कुनै हतार छैन, कुनै दबाब छैन। बस, केही मिठा कुराकानी र एउटा सुन्दर समय।',
    ],
  },
} as const;

/**
 * Five luxurious, stationary gift boxes arranged in a balanced, symmetrical arc.
 * All boxes sit flush on the oak floor (y = 0) with zero jumping or bouncing.
 */
export const GIFTS: GiftItem[] = [
  {
    id: 1,
    slug: 'christmas-wishes',
    position: [-2.18, 0, -0.32],
    rotationY: 0.28,
    dimensions: [0.88, 0.68, 0.86],
    lidHeight: 0.15,
    wrapColor: '#6D131D',
    wrapStyle: 'velvet',
    ribbonColor: '#D8B56A',
    ribbonMetalness: 0.68,
    kicker: {
      en: 'First Gift · Christmas 2026',
      ne: 'पहिलो उपहार · क्रिसमस २०२६',
    },
    title: {
      en: 'Christmas Wishes',
      ne: 'क्रिसमस शुभकामना',
    },
    paragraphs: {
      en: [
        'May this Christmas bring quiet peace to your days, gentle warmth to your evenings, and the kind of happiness that stays long after the lights are folded away.',
        'Wishing you good health, calm mornings, honest laughter, and every dream you hold quietly unfolding in its own right time.',
        'Above all, I hope the year ahead feels kind, effortless, and genuinely bright for you, Swostika.',
      ],
      ne: [
        'यो क्रिसमसले तिम्रा दिनहरूमा शान्त आनन्द, साँझहरूमा न्यानोपन, र बत्तीहरू निभेपछि पनि लामो समय रहिरहने खुसी ल्याओस्।',
        'तिम्रो सुस्वास्थ्य, शान्त बिहानी, सच्चा हाँसो, र तिमीले साँचेका हरेक सपनाहरू आफ्नै सुन्दर समयमा पूरा हुँदै जाऊन् भन्ने कामना छ।',
        'सबैभन्दा महत्वपूर्ण, आउने वर्ष तिम्रो लागि साँच्चिकै सहज, दयालु र उज्यालो रहोस्, स्वस्तिका।',
      ],
    },
    signature: {
      en: 'Warmly, Merry Christmas.',
      ne: 'न्यानो शुभकामना सहित, मेरी क्रिसमस।',
    },
  },
  {
    id: 2,
    slug: 'special-letter',
    position: [-1.1, 0, 0.26],
    rotationY: 0.14,
    dimensions: [0.82, 0.56, 0.7],
    lidHeight: 0.13,
    wrapColor: '#F1E8DA',
    wrapStyle: 'linen',
    ribbonColor: '#6D1824',
    ribbonMetalness: 0.28,
    sealColor: '#C59C54',
    kicker: {
      en: 'Second Gift · A Letter',
      ne: 'दोस्रो उपहार · एउटा चिठी',
    },
    title: {
      en: 'A Special Letter',
      ne: 'एउटा विशेष चिठी',
    },
    paragraphs: {
      en: [
        'I wanted to leave a few honest words here, simply because some quiet feelings are nicer when they are written carefully and without any hurry.',
        'In a season that often grows loud and rushed, it means a great deal to know someone who carries herself with natural calm, sincerity, and understated grace.',
        'Even small moments of conversation with you feel unhurried and genuine. Nothing forced, nothing theatrical — only warmth and quiet clarity.',
        'There is no expectation behind this note. Only sincere respect for the kindness and quiet brightness you bring simply by being yourself.',
      ],
      ne: [
        'यहाँ केही इमानदार शब्दहरू राख्न मन लाग्यो, किनकि कतिपय शान्त भावनाहरू हतार नगरी, मन लगाएर लेख्दा झन् मिठो लाग्छन्।',
        'धेरैजसो हतार र कोलाहलले भरिने समयमा, यस्तो कोही चिन्नु नै विशेष हुन्छ जसमा स्वाभाविक शान्ति, इमानदारी र सरल शालीनता हुन्छ।',
        'तिमीसँग हुने साना कुराकानीहरू पनि हताररहित र साँचा लाग्छन्। कुनै बनावट छैन — केवल न्यानोपन र शान्त स्पष्टता।',
        'यो चिठीपछाडि कुनै अपेक्षा छैन। बस, तिमी जो छ्यौ, त्यही सहजता र शान्त उज्यालोप्रतिको साँचो सम्मान हो।',
      ],
    },
    signature: {
      en: 'With quiet sincerity.',
      ne: 'शान्त र साँचो सम्मानका साथ।',
    },
  },
  {
    id: 3,
    slug: 'eyes-and-expressions',
    position: [0, 0, -0.46],
    rotationY: 0,
    dimensions: [0.96, 0.84, 0.9],
    lidHeight: 0.17,
    wrapColor: '#C8A563',
    wrapStyle: 'silk-gold',
    ribbonColor: '#3A2319',
    ribbonMetalness: 0.42,
    kicker: {
      en: 'Centerpiece · For Swostika',
      ne: 'विशेष उपहार · स्वस्तिकाका लागि',
    },
    title: {
      en: 'Eyes & Expressions',
      ne: 'आँखा र अभिव्यक्ति',
    },
    isEyesGift: true,
    paragraphs: {
      en: [
        'If I had to pause and name the quiet details that stay with me the longest, it would begin with your eyes — their calm shape, their depth, and the effortless beauty they hold without ever trying.',
        'I especially love the way you look straight at me while speaking. Your expressions shift so naturally from thought to warmth, making every sentence feel genuinely present and sincere.',
        'When you look from the front, there is a serene symmetry to your face — framed by your straight hair and that softly wavy, gently curled section in front that catches the light in the nicest way.',
        'And though you speak English gracefully as well, it is the clarity and sweetness of your Nepali speech when you talk to me that lingers most — calm, clear, and unmistakably warm.',
      ],
      ne: [
        'यदि मलाई सबैभन्दा लामो समय मनमा बसिरहने शान्त कुराहरू सम्झन भनियो भने, सुरुवात तिम्रा आँखाबाटै हुन्छ — तिनको सुन्दर आकार, गहिराइ र बिना बनावटको सहज सौन्दर्य।',
        'कुरा गर्दा तिमीले जसरी सिधै हेर्दै बोल्छ्यौ, त्यो मलाई विशेष मन पर्छ। तिम्रा अभिव्यक्तिहरू सोच र न्यानोपनबीच यति स्वाभाविक रूपमा बदलिन्छन् कि हरेक वाक्य साँचो र जीवन्त लाग्छ।',
        'अगाडिबाट हेर्दा तिम्रो मुहारमा एउटा अद्भुत शान्त सन्तुलन देखिन्छ — सिधा कपाल अनि अगाडिपट्टिको हल्का लहराएको र घुम्रिएको त्यो सानो भागले झन् सुन्दर बनाइदिन्छ।',
        'तिमी अङ्ग्रेजी पनि निकै राम्रोसँग बोल्छ्यौ, तर मसँग कुरा गर्दा तिम्रो नेपाली बोलीमा जुन स्पष्टता र मिठास सुनिन्छ, त्यो सबैभन्दा बढी मनमा रहिरहन्छ — शान्त, सफा र न्यानो।',
      ],
    },
    poemSectionTitle: {
      en: 'A Poem for Your Gaze',
      ne: 'तिम्रो दृष्टिका लागि एउटा कविता',
    },
    stanzas: {
      en: [
        [
          'Before a single sentence ends,',
          'your eyes have quietly spoken first —',
          'steady in shape, unhurried and clear,',
          'holding the stillness of winter light.',
        ],
        [
          'Seen from the front, your quiet face',
          'wears every thought without disguise,',
          'soft expressions rising gently',
          'as candlelight moves across warm glass.',
        ],
        [
          'Straight hair falls smooth beside your brow,',
          'except that softly wavy front —',
          'a delicate curve the evening keeps,',
          'graceful without asking to be noticed.',
        ],
        [
          'And when Nepali leaves your lips,',
          'each syllable arrives bright and sweet,',
          'a voice so calm, so warmly clear,',
          'it stays long after the room grows still.',
        ],
      ],
      ne: [
        [
          'एउटा वाक्य सकिनुभन्दा अघिनै,',
          'तिम्रा आँखाले चुपचाप बोलिसकेका हुन्छन् —',
          'सुन्दर आकार, हताररहित र स्पष्ट,',
          'हिउँदे उज्यालोको शान्ति बोकेका।',
        ],
        [
          'अगाडिबाट देखिँदा तिम्रो शान्त मुहारमा,',
          'हरेक भाव बिना पर्दा खुल्छन्,',
          'न्यानो सिसामा मैनबत्तीको प्रकाश सरेझैँ,',
          'सुकोमल अभिव्यक्तिहरू चुपचाप बग्छन्।',
        ],
        [
          'सिधा कपाल निधारको छेउमा शान्त झर्छ,',
          'अगाडिपट्टिको त्यो हल्का लहरीबाहेक —',
          'साँझले साँचेको त्यो सानो वक्रता,',
          'कसैको प्रशंसा नमागी आफैँ सुन्दर।',
        ],
        [
          'अनि जब तिम्रो ओठबाट नेपाली निस्कन्छ,',
          'हरेक शब्द उज्यालो र मिठो भई झर्छ,',
          'यति शान्त, यति न्यानो र स्पष्ट आवाज,',
          'कोठा शान्त भएपछि पनि मनमै गुञ्जिरहन्छ।',
        ],
      ],
    },
  },
  {
    id: 4,
    slug: 'poetry-collection',
    position: [1.1, 0, 0.26],
    rotationY: -0.14,
    dimensions: [0.82, 0.62, 0.78],
    lidHeight: 0.14,
    wrapColor: '#193C2E',
    wrapStyle: 'emerald-velvet',
    ribbonColor: '#D6B46B',
    ribbonMetalness: 0.65,
    kicker: {
      en: 'Fourth Gift · Three Poems',
      ne: 'चौथो उपहार · तीन कविताहरू',
    },
    title: {
      en: 'A Beautiful Poetry Collection',
      ne: 'सुन्दर कविता सङ्ग्रह',
    },
    poems: [
      {
        heading: {
          en: 'I. Stillness in December',
          ne: '१. डिसेम्बरको शान्ति',
        },
        stanzas: {
          en: [
            [
              'The loudest lights fade quickly in the snow,',
              'while one small candle holds the evening whole.',
              'Some graces never hurry to be seen;',
              'they simply warm the quiet edge of night.',
            ],
          ],
          ne: [
            [
              'चर्का बत्तीहरू हिउँमै छिट्टै हराउँछन्,',
              'तर एउटा सानो मैनबत्तीले साँझ थामिदिन्छ।',
              'केही शालीनताहरू देखिन हतार गर्दैनन्,',
              'तिनीहरू चुपचाप रातको किनार न्यानो पार्छन्।',
            ],
          ],
        },
      },
      {
        heading: {
          en: 'II. The Clarity of a Voice',
          ne: '२. बोलीको स्पष्टता',
        },
        stanzas: {
          en: [
            [
              'Language is a river finding stone —',
              'in gentle Nepali, yours runs crystal clear,',
              'carrying warmth without a single wasted word,',
              'sweet as quiet morning air after frost.',
            ],
          ],
          ne: [
            [
              'भाषा त ढुङ्गा भेट्टाएर बग्ने खोला हो —',
              'तिम्रो नेपाली बोली सफा कञ्चन बग्छ,',
              'एउटा पनि अनावश्यक शब्द बिना न्यानोपन बोकेर,',
              'तुसारोपछिको शान्त बिहानीको हावाझैँ मिठो।',
            ],
          ],
        },
      },
      {
        heading: {
          en: 'III. Small Light Beyond the Stars',
          ne: '३. तारापारिको सानो उज्यालो',
        },
        stanzas: {
          en: [
            [
              'Across a billion miles of winter sky,',
              'past silver clouds and roofs beneath the snow,',
              'a room is lit tonight with simple hope:',
              'that every path ahead treats you gently.',
            ],
          ],
          ne: [
            [
              'अरबौँ माइल हिउँदे आकाश पार गरेर,',
              'चाँदीका बादल र हिउँले ढाकिएका छाना काटेर,',
              'आज एउटा कोठा सरल आशाले उज्यालो छ:',
              'आउने हरेक बाटोले तिमीलाई सुकोमल स्वागत गरोस्।',
            ],
          ],
        },
      },
    ],
  },
  {
    id: 5,
    slug: 'coffee-invitation',
    position: [2.18, 0, -0.32],
    rotationY: -0.28,
    dimensions: [0.88, 0.68, 0.86],
    lidHeight: 0.15,
    wrapColor: '#EFE4D2',
    wrapStyle: 'parchment',
    ribbonColor: '#8A6745',
    ribbonMetalness: 0.45,
    sealColor: '#6F4E37',
    kicker: {
      en: 'Final Gift · An Invitation',
      ne: 'अन्तिम उपहार · एउटा निमन्त्रणा',
    },
    title: {
      en: 'A Sweet Coffee Invitation',
      ne: 'एउटा मिठो कफी निमन्त्रणा',
    },
    isCoffee: true,
  },
];
