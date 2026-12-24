import { SCENE_ASSETS } from './scenes';

export type Language = 'en' | 'ne';

export interface LocalizedText {
  en: string;
  ne: string;
}

export interface GiftSlide {
  kind: 'prose' | 'poem' | 'eyes-letter' | 'coffee-art' | 'coffee-message';
  heading: LocalizedText;
  paragraphs?: {
    en: string[];
    ne: string[];
  };
  stanzas?: {
    en: string[][];
    ne: string[][];
  };
  signature?: LocalizedText;
}

export type GiftTheme = 'crimson' | 'cream' | 'gold' | 'emerald' | 'espresso';

export interface GiftItem {
  id: number;
  slug: string;
  theme: GiftTheme;
  photo: string;
  photoAlt: LocalizedText;
  kicker: LocalizedText;
  title: LocalizedText;
  subtitle: LocalizedText;
  slides: GiftSlide[];
}

export const UI_COPY = {
  heroTitleTop: {
    en: 'MERRY CHRISTMAS 2026',
    ne: 'मेरी क्रिसमस २०२६',
  },
  heroTitleName: {
    en: 'SWOSTIKA',
    ne: 'स्वस्तिका',
  },
  openGift: {
    en: 'Open Gift',
    ne: 'उपहार खोल्नुहोस्',
  },
  swipeHint: {
    en: 'Swipe to explore',
    ne: 'थप हेर्न स्वाइप गर्नुहोस्',
  },
  soundOn: {
    en: 'Sound ON',
    ne: 'आवाज चालु',
  },
  soundOff: {
    en: 'Sound OFF',
    ne: 'आवाज बन्द',
  },
  tapForSound: {
    en: 'Tap for sound',
    ne: 'आवाजका लागि थिच्नुहोस्',
  },
  close: {
    en: 'Close',
    ne: 'बन्द गर्नुहोस्',
  },
  replayJourney: {
    en: 'Replay journey',
    ne: 'यात्रा फेरि हेर्नुहोस्',
  },
  scrollCue: {
    en: 'Scroll for gifts',
    ne: 'उपहारका लागि तल स्क्रोल गर्नुहोस्',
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

export const GIFTS: GiftItem[] = [
  {
    id: 1,
    slug: 'christmas-wishes',
    theme: 'crimson',
    photo: SCENE_ASSETS.giftCrimson,
    photoAlt: {
      en: 'Crimson velvet Christmas gift box tied with champagne gold satin ribbon',
      ne: 'सुनौलो रिबन बाँधिएको गाढा रातो मखमली क्रिसमस उपहार बाकस',
    },
    kicker: {
      en: 'Gift One · Wishes',
      ne: 'पहिलो उपहार · शुभकामना',
    },
    title: {
      en: 'Christmas Wishes',
      ne: 'क्रिसमस शुभकामना',
    },
    subtitle: {
      en: 'Warm blessings for quiet days and bright mornings ahead.',
      ne: 'शान्त दिन र उज्याला बिहानीका लागि न्यानो शुभकामना।',
    },
    slides: [
      {
        kind: 'prose',
        heading: {
          en: 'For a Peaceful Season',
          ne: 'शान्त र न्यानो मौसमका लागि',
        },
        paragraphs: {
          en: [
            'May this Christmas bring quiet peace to your days, gentle warmth to your evenings, and the kind of happiness that stays long after the lights are folded away.',
            'I hope every room you walk into feels a little calmer, lighter, and warmer simply because you are there.',
          ],
          ne: [
            'यो क्रिसमसले तिम्रा दिनहरूमा शान्त आनन्द, साँझहरूमा न्यानोपन, र बत्तीहरू निभेपछि पनि लामो समय रहिरहने खुसी ल्याओस्।',
            'तिमी पाइला राख्ने हरेक ठाउँ तिम्रो उपस्थितिकै कारण अझ शान्त, हल्का र न्यानो बनोस्।',
          ],
        },
      },
      {
        kind: 'prose',
        heading: {
          en: 'For the Year Ahead',
          ne: 'आउने समयका लागि',
        },
        paragraphs: {
          en: [
            'Wishing you good health, calm mornings, honest laughter, and every small dream you carry quietly unfolding in its own right time.',
            'Above everything else, I hope the days ahead feel kind, effortless, and genuinely bright for you, Swostika.',
          ],
          ne: [
            'तिम्रो सुस्वास्थ्य, शान्त बिहानी, सच्चा हाँसो, र तिमीले साँचेका हरेक साना सपनाहरू आफ्नै सुन्दर समयमा पूरा हुँदै जाऊन् भन्ने कामना छ।',
            'सबैभन्दा महत्वपूर्ण, आउने दिनहरू तिम्रो लागि साँच्चिकै सहज, दयालु र उज्यालो रहून्, स्वस्तिका।',
          ],
        },
        signature: {
          en: 'Warmly, Merry Christmas.',
          ne: 'न्यानो शुभकामना सहित, मेरी क्रिसमस।',
        },
      },
    ],
  },
  {
    id: 2,
    slug: 'special-letter',
    theme: 'cream',
    photo: SCENE_ASSETS.giftCream,
    photoAlt: {
      en: 'Warm cream linen Christmas gift box with burgundy velvet ribbon and antique gold wax seal',
      ne: 'बरगन्डी रिबन र सुनौलो छाप भएको क्रिम लिनेन उपहार बाकस',
    },
    kicker: {
      en: 'Gift Two · Personal Letter',
      ne: 'दोस्रो उपहार · विशेष चिठी',
    },
    title: {
      en: 'A Special Letter',
      ne: 'एउटा विशेष चिठी',
    },
    subtitle: {
      en: 'A few honest words written without hurry or expectation.',
      ne: 'कुनै हतार वा अपेक्षाबिना मन लगाएर लेखिएका केही इमानदार शब्द।',
    },
    slides: [
      {
        kind: 'prose',
        heading: {
          en: 'I. Quiet Appreciation',
          ne: '१. शान्त सम्मान',
        },
        paragraphs: {
          en: [
            'I wanted to leave a few honest words here, simply because some quiet feelings are nicer when they are written carefully and without any hurry.',
            'In a world that often grows loud and rushed, it means a great deal to know someone who carries herself with natural calm, sincerity, and understated grace.',
          ],
          ne: [
            'यहाँ केही इमानदार शब्दहरू राख्न मन लाग्यो, किनकि कतिपय शान्त भावनाहरू हतार नगरी, मन लगाएर लेख्दा झन् मिठो लाग्छन्।',
            'धेरैजसो हतार र कोलाहलले भरिने संसारमा, यस्तो कोही चिन्नु नै विशेष हुन्छ जसमा स्वाभाविक शान्ति, इमानदारी र सरल शालीनता हुन्छ।',
          ],
        },
      },
      {
        kind: 'prose',
        heading: {
          en: 'II. Simple Warmth',
          ne: '२. सरल न्यानोपन',
        },
        paragraphs: {
          en: [
            'Even brief moments of conversation with you feel unhurried and genuine. Nothing forced, nothing theatrical — only warmth and quiet clarity.',
            'There is no expectation behind this letter. Only sincere respect for the kindness and ease you bring simply by being yourself.',
          ],
          ne: [
            'तिमीसँग हुने छोटा कुराकानीहरू पनि हताररहित र साँचा लाग्छन्। कुनै बनावट छैन — केवल न्यानोपन र शान्त स्पष्टता।',
            'यो चिठीपछाडि कुनै अपेक्षा छैन। बस, तिमी जो छ्यौ, त्यही सहजता र न्यानोपनप्रतिको साँचो सम्मान हो।',
          ],
        },
        signature: {
          en: 'With quiet sincerity.',
          ne: 'शान्त र साँचो सम्मानका साथ।',
        },
      },
    ],
  },
  {
    id: 3,
    slug: 'eyes-and-expressions',
    theme: 'gold',
    photo: SCENE_ASSETS.giftGold,
    photoAlt: {
      en: 'Champagne gold metallic silk gift box tied with dark espresso satin bow',
      ne: 'गाढा खैरो साटिन रिबन बाँधिएको सुनौलो सिल्क उपहार बाकस',
    },
    kicker: {
      en: 'Gift Three · Personal Tribute',
      ne: 'तेस्रो उपहार · विशेष समर्पण',
    },
    title: {
      en: 'Your Eyes, Hair & Voice',
      ne: 'आँखा, कपाल र तिम्रो बोली',
    },
    subtitle: {
      en: 'Quiet, honest details that stay with me long after we speak.',
      ne: 'कुरा सकिएपछि पनि लामो समय मनमा बसिरहने केही साँचा र सुन्दर कुराहरू।',
    },
    slides: [
      {
        kind: 'eyes-letter',
        heading: {
          en: 'Your Eyes & Natural Expressions',
          ne: 'तिम्रा आँखा र स्वाभाविक अभिव्यक्ति',
        },
        paragraphs: {
          en: [
            'If I pause to name the details that stay with me the longest, it always begins with your eyes — their lovely, unique shape, their quiet depth, and the effortless beauty they hold.',
            'I truly admire the way you look straight at me while talking. Your expressions and natural gestures shift so gracefully from thought to warmth, turning even simple conversations into something genuinely memorable.',
          ],
          ne: [
            'यदि मलाई सबैभन्दा लामो समय मनमा बसिरहने कुराहरू सम्झन भनियो भने, सुरुवात सधैँ तिम्रा आँखाबाटै हुन्छ — तिनको सुन्दर अनि पृथक आकार, शान्त गहिराइ र बिना बनावटको सहज सौन्दर्य।',
            'कुरा गर्दा तिमीले जसरी मतिर सिधै हेर्दै बोल्छ्यौ, त्यो मलाई साँच्चिकै मन पर्छ। तिम्रा प्यारा अभिव्यक्ति र स्वाभाविक भावभङ्गीहरू सोच र न्यानोपनबीच यति सहज रूपमा बदलिन्छन् कि साधारण कुराकानी पनि विशेष बनिदिन्छ।',
          ],
        },
      },
      {
        kind: 'prose',
        heading: {
          en: 'Your Front Hair & Clear Nepali Voice',
          ne: 'अगाडिको लहराएको कपाल र तिम्रो नेपाली बोली',
        },
        paragraphs: {
          en: [
            'From the front, your face carries such serene grace — framed by your mostly straight hair and that softly curly, gently wavy section right in front. It catches the light beautifully and makes your front hairstyle feel unmistakably yours.',
            'And while every conversation with you is lovely, it is the way you speak Nepali with me that lingers deepest — your clear, distinct, natural Nepali voice carries a warmth and charm that feels calm, genuine, and uniquely special.',
          ],
          ne: [
            'अगाडिबाट हेर्दा तिम्रो मुहारमा एउटा अद्भुत शान्त सौन्दर्य देखिन्छ — धेरैजसो सिधा कपाल अनि अगाडिपट्टिको त्यो हल्का घुम्रिएको र लहराएको भागले तिम्रो अगाडिको हेयरस्टाइललाई झन् खास र सुन्दर बनाइदिन्छ।',
            'अनि तिमीले मसँग जसरी नेपाली बोल्छ्यौ, त्यो नै मनमा सबैभन्दा गहिरो गरी बसिरहन्छ — तिम्रो सफा, स्पष्ट र स्वाभाविक नेपाली आवाजमा एउटा छुट्टै मिठास, शान्ति र आत्मीयता महसुस हुन्छ।',
          ],
        },
      },
      {
        kind: 'poem',
        heading: {
          en: 'A Poem for Your Gaze',
          ne: 'तिम्रो दृष्टिका लागि कविता',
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
    ],
  },
  {
    id: 4,
    slug: 'poetry-collection',
    theme: 'emerald',
    photo: SCENE_ASSETS.giftEmerald,
    photoAlt: {
      en: 'Deep emerald velvet gift box tied with antique gold ribbon beside soft Christmas bokeh',
      ne: 'सुनौलो रिबन बाँधिएको गाढा हरियो मखमली उपहार बाकस',
    },
    kicker: {
      en: 'Gift Four · Three Poems',
      ne: 'चौथो उपहार · तीन कविता',
    },
    title: {
      en: 'A Beautiful Poetry Collection',
      ne: 'सुन्दर कविता सङ्ग्रह',
    },
    subtitle: {
      en: 'Swipe through three quiet winter verses.',
      ne: 'तीन शान्त हिउँदे कविताहरू स्वाइप गरेर पढ्नुहोस्।',
    },
    slides: [
      {
        kind: 'poem',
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
        kind: 'poem',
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
        kind: 'poem',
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
    theme: 'espresso',
    photo: SCENE_ASSETS.giftIvory,
    photoAlt: {
      en: 'Warm ivory cotton parchment gift box tied with mocha-gold satin ribbon and bronze wax seal',
      ne: 'मोका-सुनौलो रिबन र काँसाको छाप भएको क्रिम पार्चमेन्ट उपहार बाकस',
    },
    kicker: {
      en: 'Gift Five · Cozy Café Invitation',
      ne: 'पाँचौँ उपहार · न्यानो कफी र चिया निमन्त्रणा',
    },
    title: {
      en: 'A Warm Coffee & Tea Invitation',
      ne: 'एक कप न्यानो कफी र चिया',
    },
    subtitle: {
      en: 'Steaming cups, soft light, no hurry — just a quiet winter moment.',
      ne: 'तातो कप, मधुरो उज्यालो, कुनै हतार छैन — बस एउटा शान्त हिउँदे पल।',
    },
    slides: [
      {
        kind: 'coffee-art',
        heading: {
          en: 'A Cozy Winter Table',
          ne: 'न्यानो हिउँदे क्याफेको पल',
        },
        paragraphs: {
          en: ['Coffee or warm tea by candlelight — swipe gently to read this note.'],
          ne: ['मैनबत्तीको उज्यालोमा तातो कफी वा चिया — यो निमन्त्रणा पढ्न बिस्तारै स्वाइप गर्नुहोस्।'],
        },
      },
      {
        kind: 'coffee-message',
        heading: {
          en: 'Maybe Someday',
          ne: 'कहिल्यै समय मिल्यो भने',
        },
      },
    ],
  },
];
