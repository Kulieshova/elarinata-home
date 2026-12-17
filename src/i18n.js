// English is written straight into index.html and src/catalog.js. This file holds the Polish and
// Ukrainian for every marked element (data-i18n="key"), for the catalogue, and for the strings the
// script itself writes, plus the helpers that apply them: in the browser on /pl/ and /uk/, and at
// build time to write a ready-translated page for each.

/** Polish for elements in index.html, by their data-i18n key. */
const PL = {
  skip: 'Przejdź do projektowania monogramu',
  navDesigns: 'Wzory',
  navMonogram: 'Monogram',
  navReviews: 'Opinie',
  cta: 'Zaprojektuj monogram',
  ctaDesigns: 'Zobacz wzory',

  heroEyebrow: 'Haftowane tekstylia stołowe',
  heroA: 'Lniane serwetki,',
  heroB: 'haftowane',
  heroC: 'na zamówienie.',
  lede: 'Lniane serwetki, podkładki i bieżniki z Twoim monogramem albo jednym z naszych wzorów.',
  scrollHint: 'Przewiń, aby rozłożyć',

  cap1A: 'Na początku jest',
  cap1B: 'gładki len',
  cap1Text: 'Przycięty, obszyty i wyprasowany, zanim pojawi się na nim pierwsza litera.',
  cap2A: 'Potem wybierasz',
  cap2B: 'litery',
  cap2Text: 'Jeden inicjał, dwa albo trzy litery rodzinnego monogramu, w wybranym kolorze nici.',
  cap3A: 'A my je haftujemy,',
  cap3B: 'nitka po nitce',
  cap3Text: 'Ścieg przy ściegu na podkładzie, aż litery uniosą się nad tkaniną.',

  dsEyebrow: 'Wzory',
  dsA: 'Wzór na',
  dsB: 'każdy stół',
  dsLede: 'Po kilka wzorów z każdej kolekcji. Pozostałe, ponad',
  dsLede2: 'wzorów, znajdziesz w naszym',
  dsShop: 'sklepie na Etsy',

  gEyebrow: 'Galeria',
  gA: 'Na',
  gB: 'stole',

  desEyebrow: 'Twój monogram',
  desA: 'A teraz stwórz',
  desB: 'swój',
  viewFolded: 'Złożona',
  viewOpen: 'Rozłożona',
  viewClose: 'Zbliżenie',
  fLetters: 'Twoje litery',
  fLettersHint: 'Najwyżej trzy. Przy trzech środkowa jest większa, jak każe tradycja.',
  fStyle: 'Krój liter',
  styleScript: 'Ozdobny',
  styleItalic: 'Kursywa',
  styleRoman: 'Antykwa',
  fFrame: 'Ramka',
  frameNone: 'Brak',
  frameLaurel: 'Wawrzyn',
  frameRing: 'Okrąg',
  fThread: 'Nić',
  fLinen: 'Len',
  fEdge: 'Brzeg',
  edgeHemstitch: 'Mereżka',
  edgePlain: 'Gładki obrąbek',
  edgeBorder: 'Atłasowa bordiura',
  toOrder: 'Zapytaj o ten wzór',

  rEyebrow: 'Miłe słowa',
  rA: 'Ze stołów',
  rB: 'już nakrytych',
  rReviews: 'Opinie na Etsy',
  rSales: 'Wysłane zamówienia',
  rSince: 'Na Etsy od',
  rAll: 'Przeczytaj wszystkie opinie na Etsy',

  proEyebrow: 'Jak to działa',
  proA: 'Od Twoich liter',
  proB: 'do Twojego stołu',
  s1Title: 'Wybierz wzór',
  s1Text: 'Stwórz tu swój monogram albo wybierz wzór z kolekcji i napisz, ile sztuk potrzebujesz.',
  s2Title: 'Odpowiadamy z wyceną',
  s2Text: 'Dostajesz podgląd wzoru, cenę i termin realizacji.',
  s3Title: 'Haftujemy Twoje zamówienie',
  s3Text: 'Każda sztuka jest haftowana, prana i prasowana w naszej pracowni.',
  s4Title: 'Przychodzi gotowe na stół',
  s4Text: 'Złożone, zapakowane i wysłane do Ciebie albo do osoby, którą chcesz obdarować.',

  noteText:
    'Nazwa Elarinata powstała z trzech imion: Elizaveta, Arina i Nataliia. To moje córki i moje nieustające źródło inspiracji. To, co tworzę, jest blisko związane z rodziną, pamięcią i cichym pięknem przedmiotów, z którymi żyjemy na co dzień.',
  noteSign: 'Lena',
  noteBy: 'Elena Kuleshova, założycielka · Ukraińska pracownia, obecnie działająca w Polsce',

  ordEyebrow: 'Zapytanie o wycenę',
  ordA: 'Opowiedz nam o',
  ordB: 'swoim zamówieniu',
  sumTitle: 'Twój wzór',
  sumChange: 'Zmień wzór',
  oPiece: 'Co chcesz zamówić?',
  pieceNapkins: 'Serwetki',
  piecePlacemats: 'Podkładki',
  pieceRunner: 'Bieżnik',
  pieceTowels: 'Ściereczki',
  pieceOther: 'Coś innego',
  oName: 'Imię i nazwisko',
  oEmail: 'E-mail',
  oCount: 'Ile sztuk',
  oDate: 'Na kiedy',
  optional: '(opcjonalnie)',
  oNotes: 'Coś jeszcze',
  oSend: 'Wyślij zapytanie',
  oEtsy: 'Wolisz zamówić przez Etsy?',
  oEtsyLink: 'Poproś tam o zamówienie indywidualne',
};

/** Ukrainian, same keys. */
const UK = {
  skip: 'Перейти до створення монограми',
  navDesigns: 'Візерунки',
  navMonogram: 'Монограма',
  navReviews: 'Відгуки',
  cta: 'Створити монограму',
  ctaDesigns: 'Переглянути візерунки',

  heroEyebrow: 'Вишитий столовий текстиль',
  heroA: 'Лляні серветки,',
  heroB: 'вишиті',
  heroC: 'на замовлення.',
  lede: 'Лляні серветки, підкладки під тарілки й доріжки з вашою монограмою або одним із наших візерунків.',
  scrollHint: 'Гортайте, щоб розгорнути',

  cap1A: 'Спершу це',
  cap1B: 'простий льон',
  cap1Text: 'Викроєний, підшитий і випрасуваний ще до того, як на ньому з’явиться перша літера.',
  cap2A: 'Потім ви обираєте',
  cap2B: 'літери',
  cap2Text: 'Один ініціал, два або три літери родинної монограми, ниткою, яка вам до вподоби.',
  cap3A: 'А ми їх вишиваємо,',
  cap3B: 'нитка за ниткою',
  cap3Text: 'Стібок до стібка поверх настилу, доки літери не піднімуться над тканиною.',

  dsEyebrow: 'Візерунки',
  dsA: 'Візерунок для',
  dsB: 'кожного столу',
  dsLede: 'По кілька виробів із кожної колекції. Решта, понад',
  dsLede2: 'візерунків, у нашій',
  dsShop: 'крамниці на Etsy',

  gEyebrow: 'Галерея',
  gA: 'На',
  gB: 'столі',

  desEyebrow: 'Ваша монограма',
  desA: 'А тепер створіть',
  desB: 'свою',
  viewFolded: 'Складена',
  viewOpen: 'Розгорнута',
  viewClose: 'Зблизька',
  fLetters: 'Ваші літери',
  fLettersHint: 'До трьох. Якщо літер три, середня більша, як велить традиція.',
  fStyle: 'Шрифт',
  styleScript: 'Рукописний',
  styleItalic: 'Курсив',
  styleRoman: 'Антиква',
  fFrame: 'Рамка',
  frameNone: 'Без рамки',
  frameLaurel: 'Лавр',
  frameRing: 'Коло',
  fThread: 'Нитка',
  fLinen: 'Льон',
  fEdge: 'Край',
  edgeHemstitch: 'Мережка',
  edgePlain: 'Простий підгин',
  edgeBorder: 'Гладьова облямівка',
  toOrder: 'Замовити цей дизайн',

  rEyebrow: 'Теплі слова',
  rA: 'Зі столів,',
  rB: 'уже накритих',
  rReviews: 'Відгуки на Etsy',
  rSales: 'Надіслані замовлення',
  rSince: 'На Etsy з',
  rAll: 'Читати всі відгуки на Etsy',

  proEyebrow: 'Як це працює',
  proA: 'Від ваших літер',
  proB: 'до вашого столу',
  s1Title: 'Оберіть дизайн',
  s1Text: 'Створіть тут свою монограму або оберіть візерунок із колекції та напишіть, скільки виробів вам потрібно.',
  s2Title: 'Ми відповідаємо з ціною',
  s2Text: 'Ви отримуєте ескіз дизайну, ціну й термін виконання.',
  s3Title: 'Ми вишиваємо ваше замовлення',
  s3Text: 'Кожен виріб вишиваємо, перемо й прасуємо у своїй майстерні.',
  s4Title: 'Замовлення приїздить готовим до столу',
  s4Text: 'Складене, загорнуте й надіслане вам або тому, кому ви його даруєте.',

  noteText:
    'Назва Elarinata складена з трьох імен: Єлизавета, Аріна й Наталія. Це мої доньки й моє постійне джерело натхнення. Те, що я створюю, тісно пов’язане з родиною, пам’яттю й тихою красою речей, серед яких ми живемо щодня.',
  noteSign: 'Лена',
  noteBy: 'Олена Кулєшова, засновниця · Українська студія, що нині працює в Польщі',

  ordEyebrow: 'Запит ціни',
  ordA: 'Розкажіть нам про',
  ordB: 'ваше замовлення',
  sumTitle: 'Ваш дизайн',
  sumChange: 'Змінити дизайн',
  oPiece: 'Що б ви хотіли?',
  pieceNapkins: 'Серветки',
  piecePlacemats: 'Підкладки під тарілки',
  pieceRunner: 'Доріжка на стіл',
  pieceTowels: 'Рушники',
  pieceOther: 'Щось інше',
  oName: 'Ваше ім’я',
  oEmail: 'Електронна пошта',
  oCount: 'Скільки виробів',
  oDate: 'На яку дату',
  optional: '(необов’язково)',
  oNotes: 'Щось іще',
  oSend: 'Надіслати запит',
  oEtsy: 'Зручніше замовити через Etsy?',
  oEtsyLink: 'Надішліть там запит на індивідуальне замовлення',
};

/** Element text by language. English lives in index.html itself. */
export const TEXT = { pl: PL, uk: UK };

/** The languages, in the order the switcher shows them. `short` is what the switcher prints. */
export const LANGS = {
  en: { path: '/', short: 'EN', name: 'English' },
  pl: { path: '/pl/', short: 'PL', name: 'Polski' },
  uk: { path: '/uk/', short: 'UA', name: 'Українська' },
};

/** Parts of the page head that are attributes, not element text. */
export const PAGE = {
  en: {
    title: 'Elarinata Home · Table linen, embroidered to order',
    description: 'Linen napkins, placemats and table runners, embroidered with your monogram or one of our designs. Design yours and request a quote.',
  },
  pl: {
    title: 'Elarinata Home · Lniane serwetki haftowane na zamówienie',
    description: 'Lniane serwetki, podkładki i bieżniki haftowane Twoim monogramem albo jednym z naszych wzorów. Zaprojektuj swój i poproś o wycenę.',
  },
  uk: {
    title: 'Elarinata Home · Лляні серветки, вишиті на замовлення',
    description: 'Лляні серветки, підкладки й доріжки на стіл із вашою монограмою або одним із наших візерунків. Створіть свою й запитайте ціну.',
  },
};

/** Strings the script writes. `{name}` marks a value filled in at the time. */
const SCRIPT = {
  en: {
    needName: 'Please tell us your name.',
    needEmail: 'Please leave an email so we can reply.',
    badEmail: 'That email does not look right.',
    sending: 'Sending…',
    sentTitle: 'Thank you. Your request is with us.',
    sentText: 'We will reply to {email} with a preview and a price.',
    failed: 'That did not send. Please try again in a moment.',
    failedEmail: 'That did not send. Please write to us at {email}.',
    mailTitle: 'One more step: send the email we just opened.',
    mailText: 'Your design is written into it. We will reply with a preview and a price.',
    mailSubject: 'Monogram request',
    unconnected: 'This form is not connected yet: the shop’s email address still has to be added.',
    sumLetters: 'Letters',
    sumStyle: 'Lettering',
    sumThread: 'Thread',
    sumLinen: 'Linen',
    sumEdge: 'Edge',
    summary: '“{letters}” in {style} lettering ({frame}), {thread} thread on {linen} linen, {edge}',
    mailDesign: 'Design',
    mailOrder: 'Order',
    mailPieces: '{count} pieces',
    mailDate: 'Needed by',
    mailName: 'Name',
    mailEmail: 'Email',
    mailNotes: 'Notes',
    viewOnEtsy: 'View on Etsy',
    allOnEtsy: 'All {label} on Etsy',
    viewLabel: 'View',
    quote: '“{text}”',
    quotesNote: '',
  },
  pl: {
    needName: 'Podaj imię, żebyśmy wiedzieli, komu odpowiedzieć.',
    needEmail: 'Podaj adres e-mail, na który mamy odpowiedzieć.',
    badEmail: 'Ten adres e-mail wygląda na niepełny.',
    sending: 'Wysyłamy…',
    sentTitle: 'Dziękujemy. Twoje zapytanie jest już u nas.',
    sentText: 'Odpowiemy na adres {email} z podglądem i ceną.',
    failed: 'Nie udało się wysłać. Spróbuj ponownie za chwilę.',
    failedEmail: 'Nie udało się wysłać. Napisz do nas na {email}.',
    mailTitle: 'Jeszcze jeden krok: wyślij wiadomość, którą właśnie otworzyliśmy.',
    mailText: 'Twój wzór jest w niej opisany. Odpowiemy z podglądem i ceną.',
    mailSubject: 'Zapytanie o monogram',
    unconnected: 'Ten formularz nie jest jeszcze podłączony: trzeba dodać adres e-mail sklepu.',
    sumLetters: 'Litery',
    sumStyle: 'Krój liter',
    sumThread: 'Nić',
    sumLinen: 'Len',
    sumEdge: 'Brzeg',
    summary: '„{letters}”, krój: {style} ({frame}), nić: {thread}, len: {linen}, brzeg: {edge}',
    mailDesign: 'Wzór',
    mailOrder: 'Zamówienie',
    mailPieces: 'sztuk: {count}',
    mailDate: 'Na kiedy',
    mailName: 'Imię i nazwisko',
    mailEmail: 'E-mail',
    mailNotes: 'Uwagi',
    viewOnEtsy: 'Zobacz na Etsy',
    allOnEtsy: 'Cała kolekcja na Etsy',
    viewLabel: 'Widok',
    quote: '„{text}”',
    quotesNote: 'Opinie w naszym tłumaczeniu. Oryginały są na Etsy.',
  },
  uk: {
    needName: 'Вкажіть ім’я, щоб ми знали, кому відповісти.',
    needEmail: 'Вкажіть електронну пошту для відповіді.',
    badEmail: 'Схоже, адресу пошти введено не повністю.',
    sending: 'Надсилаємо…',
    sentTitle: 'Дякуємо. Ваш запит уже в нас.',
    sentText: 'Ми відповімо на {email} з ескізом і ціною.',
    failed: 'Не вдалося надіслати. Спробуйте ще раз за хвилину.',
    failedEmail: 'Не вдалося надіслати. Напишіть нам на {email}.',
    mailTitle: 'Ще один крок: надішліть лист, який ми щойно відкрили.',
    mailText: 'Ваш дизайн уже описано в ньому. Ми відповімо з ескізом і ціною.',
    mailSubject: 'Запит на монограму',
    unconnected: 'Цю форму ще не підключено: потрібно додати електронну пошту крамниці.',
    sumLetters: 'Літери',
    sumStyle: 'Шрифт',
    sumThread: 'Нитка',
    sumLinen: 'Льон',
    sumEdge: 'Край',
    summary: '«{letters}», шрифт: {style} ({frame}), нитка: {thread}, льон: {linen}, край: {edge}',
    mailDesign: 'Дизайн',
    mailOrder: 'Замовлення',
    mailPieces: 'кількість: {count}',
    mailDate: 'На яку дату',
    mailName: 'Ім’я',
    mailEmail: 'Пошта',
    mailNotes: 'Примітки',
    viewOnEtsy: 'Дивитися на Etsy',
    allOnEtsy: 'Уся колекція на Etsy',
    viewLabel: 'Вигляд',
    quote: '«{text}»',
    quotesNote: 'Відгуки в нашому перекладі. Оригінали є на Etsy.',
  },
};

/** Names of threads, linens, lettering, frames and edges, by their English name. */
const NAMES = {
  pl: {
    Ivory: 'Kość słoniowa',
    Champagne: 'Szampański',
    'Antique gold': 'Stare złoto',
    Taupe: 'Taupe',
    Sage: 'Szałwia',
    'French blue': 'Francuski błękit',
    Navy: 'Granat',
    Burgundy: 'Burgund',
    Charcoal: 'Grafit',
    White: 'Biały',
    Oatmeal: 'Owsiany',
    Sky: 'Błękitny',
    Script: 'Ozdobny',
    Italic: 'Kursywa',
    Roman: 'Antykwa',
    'No frame': 'bez ramki',
    Laurel: 'wawrzyn',
    Ring: 'okrąg',
    Hemstitch: 'Mereżka',
    'Plain hem': 'Gładki obrąbek',
    'Satin border': 'Atłasowa bordiura',
    Napkins: 'Serwetki',
    Placemats: 'Podkładki',
    'A table runner': 'Bieżnik',
    'Tea towels': 'Ściereczki',
    'Something else': 'Coś innego',
  },
  uk: {
    Ivory: 'Слонова кістка',
    Champagne: 'Шампань',
    'Antique gold': 'Старе золото',
    Taupe: 'Тауп',
    Sage: 'Шавлія',
    'French blue': 'Французький синій',
    Navy: 'Темно-синій',
    Burgundy: 'Бордо',
    Charcoal: 'Графіт',
    White: 'Білий',
    Oatmeal: 'Вівсяний',
    Sky: 'Небесний',
    Script: 'Рукописний',
    Italic: 'Курсив',
    Roman: 'Антиква',
    'No frame': 'без рамки',
    Laurel: 'лавр',
    Ring: 'коло',
    Hemstitch: 'Мережка',
    'Plain hem': 'Простий підгин',
    'Satin border': 'Гладьова облямівка',
    Napkins: 'Серветки',
    Placemats: 'Підкладки під тарілки',
    'A table runner': 'Доріжка на стіл',
    'Tea towels': 'Рушники',
    'Something else': 'Щось інше',
  },
};

/**
 * The catalogue in Polish and Ukrainian: collections by key ([label, intro]), pieces by Etsy
 * listing id, gallery descriptions by photo file, and each review (by its place in REVIEWS) with
 * the product named under it.
 */
const CATALOG = {
  pl: {
    monograms: ['Monogramy', 'Jedna litera, dwie albo pełny rodzinny monogram, w wybranej ramce i kolorze nici.'],
    weddings: ['Wesela', 'Inicjały, imiona i daty na stół, dla pary młodej i dla gości, którzy zabiorą je na pamiątkę.'],
    florals: ['Kwiaty', 'Polne kwiaty, irysy, lawenda i róże, haftowane wieloma kolorami nici.'],
    classics: ['Klasyka', 'Oset, pszczoła, liść dębu, muszla: motywy, które spokojnie wyglądają na nakrytym stole.'],
    china: ['Do Twojej porcelany', 'Hafty zaprojektowane tak, by pasowały do ulubionych wzorów zastawy.'],
    christmas: ['Boże Narodzenie', 'Wieńce, dziadki do orzechów i zwierzątka w szalikach, z Twoim inicjałem lub bez.'],
    easter: ['Wielkanoc', 'Zajączki, gniazda i wiosenne kwiaty na wielkanocny stół.'],
    table: ['Nie tylko serwetki', 'Podkładki, bieżniki, ściereczki i podstawki z tego samego lnu.'],

    4532065250: 'Inicjał w falistej ramce',
    4539805048: 'Inicjał w sześciokącie z listkami',
    4536551571: 'Ramka vintage z różami',
    4544984593: 'Litery wśród gałązek',
    899288030: 'Spleciony monogram',
    1424251502: 'Monogram z dwóch liter',
    4536520309: 'Inicjał pod niebieską kokardą',
    1061854119: 'Monogram w rombie',
    4540318726: 'Inicjały ton w ton',
    4536550089: 'Ramka z róż, ecru na ecru',
    4577295896: 'Imię przy każdym nakryciu',
    4540307650: 'Monogram botaniczny',
    4539816992: 'Koronkowy narożnik',
    1081549542: 'Monogram na rocznicę',
    1726959744: 'Imię wśród polnych kwiatów',
    4540120033: 'Biel na błękicie',
    4311506225: 'Łąka polnych kwiatów',
    4536410712: 'Niebieski irys',
    1741165859: 'Bukiet stokrotek',
    1028999154: 'Kosz lawendy',
    1023785868: 'Chaber',
    1055453969: 'Narożnik z różą',
    4524598134: 'Bukiecik niezapominajek',
    1416617363: 'Róże ogrodowe',
    4531593018: 'Szkocki oset',
    1424303516: 'Królowa pszczół',
    4530527442: 'Karczoch',
    4412107258: 'Liść dębu i żołądź',
    4507674333: 'Kuchnia śródziemnomorska',
    1886548491: 'Muszla z koronką',
    4540345774: 'Biel na bieli',
    4524158980: 'Narożny ornament ecru',
    4544976604: 'Podkładka z niebieskimi różami',
    4474737524: 'Wiejskie róże',
    4588826596: 'Błękit i złoto',
    1029936398: 'Czeskie gąski',
    4363082664: 'Koral',
    4484730032: 'Chryzantema',
    1834683886: 'Bukiet biel na bieli',
    4381643748: 'Czarny motyw kwiatowy',
    4381618767: 'Monogram w wieńcu',
    4593387582: 'Świąteczna myszka',
    1727066489: 'Dziadek do orzechów',
    4593361557: 'Zimowe zwierzątka, komplet sześciu',
    4593368495: 'Świąteczny królik',
    906858897: 'Wieniec z poinsecją',
    4392121083: 'Inicjał w zielonym wieńcu',
    1591689066: 'Monogram z szyszką',
    1379734508: 'Zajączek z marchewką',
    1412372902: 'Królik z bajki',
    4477558742: 'Zajączki w wiankach',
    1682970223: 'Rodzina zajączków, komplet sześciu',
    930419202: 'Ptak i gniazdo',
    928912772: 'Monogram w kwiatowym wianku',
    1391514752: 'Serwetka z falbanką i zajączkiem',
    1412379390: 'Królik w błękicie',
    1621199385: 'Lniana podkładka z falbanką',
    4585300645: 'Aksamitne podkładki z falbanką',
    4541938693: 'Bieżnik z granatem i ptakiem',
    4306225895: 'Lniany bieżnik z falbanką',
    4540716352: 'Ściereczka ze słonecznikami',
    4630863333: 'Ściereczka z labradorami',
    1430332588: 'Ściereczka z polnymi kwiatami',
    4597153099: 'Podstawki mahjong',

    '4540318726_g3': 'Biała lniana serwetka z inicjałami ton w ton w złotym pierścieniu na różowym talerzu',
    '4536550089_g5': 'Zbliżenie monogramu w kolorze ecru w owalnej ramce z haftowanych róż',
    '4412107258_g2': 'Serwetka z haftowanym liściem dębu na talerzu wśród zieleni',
    '4544976604_g2': 'Lniana podkładka z falistym brzegiem i niebieskimi różami pod filiżanką',
    '4524158980_g1': 'Nakrycie z serwetką w kolorze ecru przewiązaną wstążką',
    '1424303516_g4': 'Biała serwetka z pszczołą w wieńcu laurowym, w plecionym pierścieniu',
    '4536550089_g1': 'Nakrycie z serwetką z monogramem przewiązaną wstążką na talerzach o falistym brzegu',
    '4544976604_g3': 'Zbliżenie niebieskich róż haftowanych na lnie',
    '4311506225_g2': 'Serwetka z haftem polnych kwiatów przewiązana wstążką na talerzu',
    '4540307650_g2': 'Złożona serwetka z czarnym botanicznym monogramem na talerzu ze złotym brzegiem',
    '4524158980_g4': 'Zbliżenie narożnego ornamentu ecru haftowanego na naturalnym lnie',
    '4311506225_g4': 'Stół nakryty serwetką z polnymi kwiatami, świecami i konwaliami',

    'Star of David napkins': 'Serwetki z gwiazdą Dawida',
    'Christmas placemats': 'Świąteczne podkładki',
    'Wedding monogram napkins': 'Serwetki z monogramem ślubnym',
    'Tea rose napkins': 'Serwetki z różą herbacianą',
    'Translated from German': 'Przetłumaczono z niemieckiego',

    review0: 'Te przepiękne serwetki na żywo są jeszcze ładniejsze. Są pięknie wyhaftowane. Gorąco polecam ten sklep!',
    review1: 'Od lat szukam pięknych świątecznych podkładek i te są przepiękne!! Bardzo starannie wykonane, dotarły szybko.',
    review2: 'To był fantastyczny prezent na ślub naszych przyjaciół. Bardzo dobra jakość i dbałość o szczegóły.',
    review3: 'Serwetki idealnie pasują do wzoru porcelany mojej ciotecznej babci.',
    review4: 'Absolutnie piękne i znakomicie wykonane, a szczególnie ujął mnie niezwykle miły kontakt z Leną. Zdecydowanie polecam.',
    review5: 'To wyjątkowe serwetki. Bardzo piękne i starannie wykonane.',
  },
  uk: {
    monograms: ['Монограми', 'Одна літера, дві або повна родинна монограма, у рамці й нитці на ваш вибір.'],
    weddings: ['Весілля', 'Ініціали, імена й дати для столу, для пари та гостей, які збережуть їх на згадку.'],
    florals: ['Квіти', 'Польові квіти, іриси, лаванда й троянди, вишиті нитками багатьох кольорів.'],
    classics: ['Класика', 'Будяк, бджола, дубовий лист, мушля: мотиви, що спокійно лягають на накритий стіл.'],
    china: ['До вашої порцеляни', 'Вишивка, створена, щоб пасувати до улюблених візерунків посуду.'],
    christmas: ['Різдво', 'Вінки, лускунчики й звірята в шаликах, з вашим ініціалом або без.'],
    easter: ['Великдень', 'Зайчики, гнізда й весняні квіти для великоднього столу.'],
    table: ['Не лише серветки', 'Підкладки під тарілки, доріжки, рушники й підставки з того самого льону.'],

    4532065250: 'Ініціал у фестонній рамці',
    4539805048: 'Ініціал у шестикутнику з листям',
    4536551571: 'Вінтажна рамка з трояндами',
    4544984593: 'Літери серед гілок',
    899288030: 'Переплетена монограма',
    1424251502: 'Монограма з двох літер',
    4536520309: 'Ініціал під блакитним бантом',
    1061854119: 'Монограма в ромбі',
    4540318726: 'Ініціали тон у тон',
    4536550089: 'Рамка з троянд, айворі на айворі',
    4577295896: 'Ім’я біля кожного прибору',
    4540307650: 'Ботанічна монограма',
    4539816992: 'Мереживний куточок',
    1081549542: 'Монограма до річниці',
    1726959744: 'Ім’я серед польових квітів',
    4540120033: 'Біле на блакитному',
    4311506225: 'Лука польових квітів',
    4536410712: 'Синій ірис',
    1741165859: 'Букет ромашок',
    1028999154: 'Кошик лаванди',
    1023785868: 'Волошка',
    1055453969: 'Куточок із трояндою',
    4524598134: 'Букетик незабудок',
    1416617363: 'Садові троянди',
    4531593018: 'Шотландський будяк',
    1424303516: 'Бджола-королева',
    4530527442: 'Артишок',
    4412107258: 'Дубовий лист і жолудь',
    4507674333: 'Середземноморська кухня',
    1886548491: 'Мушля з мереживом',
    4540345774: 'Біле по білому',
    4524158980: 'Кутовий орнамент айворі',
    4544976604: 'Підкладка з блакитними трояндами',
    4474737524: 'Сільські троянди',
    4588826596: 'Синє із золотом',
    1029936398: 'Чеські гуси',
    4363082664: 'Корал',
    4484730032: 'Хризантема',
    1834683886: 'Букет біле по білому',
    4381643748: 'Чорний квітковий мотив',
    4381618767: 'Монограма у вінку',
    4593387582: 'Різдвяна мишка',
    1727066489: 'Лускунчик',
    4593361557: 'Зимові звірята, набір із шести',
    4593368495: 'Різдвяний кролик',
    906858897: 'Вінок із пуансетією',
    4392121083: 'Ініціал у зеленому вінку',
    1591689066: 'Монограма з шишкою',
    1379734508: 'Зайчик із морквою',
    1412372902: 'Кролик із казки',
    4477558742: 'Зайчики у віночках',
    1682970223: 'Родина зайчиків, набір із шести',
    930419202: 'Пташка й гніздо',
    928912772: 'Монограма у квітковому вінку',
    1391514752: 'Серветка з рюшем і зайчиком',
    1412379390: 'Кролик у блакитному',
    1621199385: 'Лляна підкладка з рюшем',
    4585300645: 'Оксамитові підкладки з рюшем',
    4541938693: 'Доріжка з гранатом і пташкою',
    4306225895: 'Лляна доріжка з рюшем',
    4540716352: 'Рушник із соняшниками',
    4630863333: 'Рушник із лабрадорами',
    1430332588: 'Рушник із польовими квітами',
    4597153099: 'Підставки «Маджонг»',

    '4540318726_g3': 'Біла лляна серветка з ініціалами тон у тон у золотому кільці на рожевій тарілці',
    '4536550089_g5': 'Монограма кольору айворі в овальній рамці з вишитих троянд, зблизька',
    '4412107258_g2': 'Серветка з вишитим дубовим листом на тарілці серед зелені',
    '4544976604_g2': 'Лляна підкладка з хвилястим краєм і блакитними трояндами під чашкою',
    '4524158980_g1': 'Сервірування із серветкою кольору айворі, перев’язаною стрічкою',
    '1424303516_g4': 'Біла серветка з бджолою в лавровому вінку, у плетеному кільці',
    '4536550089_g1': 'Сервірування із серветкою з монограмою, перев’язаною стрічкою, на тарілках із хвилястим краєм',
    '4544976604_g3': 'Блакитні троянди, вишиті на льоні, зблизька',
    '4311506225_g2': 'Серветка з вишитими польовими квітами, перев’язана стрічкою, на тарілці',
    '4540307650_g2': 'Складена серветка з чорною ботанічною монограмою на тарілці із золотим обідком',
    '4524158980_g4': 'Кутовий орнамент айворі, вишитий на натуральному льоні, зблизька',
    '4311506225_g4': 'Стіл, накритий серветкою з польовими квітами, свічками й конваліями',

    'Star of David napkins': 'Серветки із зіркою Давида',
    'Christmas placemats': 'Різдвяні підкладки',
    'Wedding monogram napkins': 'Серветки з весільною монограмою',
    'Tea rose napkins': 'Серветки з чайною трояндою',
    'Translated from German': 'Переклад з німецької',

    review0: 'Ці розкішні серветки наживо ще гарніші. Вони чудово вишиті. Дуже рекомендую цю крамницю!',
    review1: 'Роками шукаю гарні різдвяні підкладки, і ці просто чудові!! Дуже якісно зроблені, приїхали швидко.',
    review2: 'Це був чудовий подарунок на весілля наших друзів. Дуже добра якість і увага до деталей.',
    review3: 'Серветки ідеально пасують до візерунка порцеляни моєї двоюрідної бабусі.',
    review4: 'Надзвичайно гарно й бездоганно зроблено, а особливо мені сподобалося дуже привітне спілкування з Леною. Однозначно рекомендую.',
    review5: 'Це вишукані серветки. Дуже гарні й якісно зроблені.',
  },
};

/** The page's language: /pl/ is Polish, /uk/ Ukrainian, everything else English. `?lang=uk` forces one, for previews. */
export const lang = (() => {
  if (typeof location === 'undefined') return 'en';
  const forced = new URLSearchParams(location.search).get('lang');
  if (forced in LANGS) return forced;
  const first = location.pathname.split('/')[1];
  return first in TEXT ? first : 'en';
})();

/** A script string in the page's language, with `{name}` values filled in. */
export function t(key, values = {}) {
  const text = SCRIPT[lang][key] ?? SCRIPT.en[key] ?? key;
  return text.replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ''));
}

/** A thread, linen, lettering, frame or edge name in the page's language. */
export const named = (english) => NAMES[lang]?.[english] ?? english;

/** A catalogue text in the page's language, or the English given. */
export const fromCatalog = (key, english) => CATALOG[lang]?.[key] ?? english;

/** In the browser: mark the current language in the switcher and translate the page. Safe to run twice. */
export function applyLanguage() {
  for (const link of document.querySelectorAll('.langs a')) {
    const code = link.hreflang;
    if (code === lang) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
    // Remember a choice made by hand, so the first-visit language guess never overrides it.
    link.addEventListener('click', () => {
      try {
        localStorage.setItem('lang', code);
      } catch {}
    });
  }
  if (lang === 'en') return;
  const page = PAGE[lang];
  document.documentElement.lang = lang;
  document.title = page.title;
  document.querySelector('meta[name="description"]')?.setAttribute('content', page.description);
  for (const el of document.querySelectorAll('[data-i18n]')) {
    const text = TEXT[lang][el.dataset.i18n];
    if (text) el.textContent = text;
  }
  for (const el of document.querySelectorAll('[data-i18n-aria]')) el.setAttribute('aria-label', t(el.dataset.i18nAria));
}

const escapeHtml = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** At build time: the built index.html in another language, as a string. */
export function translateHtml(html, code) {
  let out = html;
  for (const [key, text] of Object.entries(TEXT[code])) {
    const marked = new RegExp(`(<[^<>]*\\bdata-i18n="${key}"[^<>]*>)[^<]*(<)`, 'g');
    out = out.replace(marked, (_, open, close) => open + escapeHtml(text) + close);
  }
  const page = PAGE[code];
  const en = PAGE.en;
  return out
    .replace('<html lang="en">', `<html lang="${code}">`)
    .replace(`<title>${escapeHtml(en.title)}</title>`, `<title>${escapeHtml(page.title)}</title>`)
    .replace(`content="${en.description}"`, `content="${page.description}"`)
    .replace(/(<a[^<>]*hreflang="en"[^<>]*) aria-current="true"/, '$1')
    .replace(new RegExp(`(<a[^<>]*hreflang="${code}"[^<>]*)>`), '$1 aria-current="true">');
}
