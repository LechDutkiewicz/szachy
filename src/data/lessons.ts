import type { Chapter, Lesson } from './types';

const START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

// ---------------------------------------------------------------- 1. Rozgrzewka
const wartosc: Lesson = {
  id: 'wartosc',
  title: 'Ile warte są figury?',
  icon: '⚖️',
  parent:
    'Wartości figur (pion 1, skoczek 3, goniec 3, wieża 5, hetman 9) to fundament każdej decyzji o wymianie. Przy wspólnej grze pytaj dziecko po każdym biciu: „ile zyskałeś, ile oddałeś?”. Liczenie na głos szybko wchodzi w nawyk.',
  slides: [
    {
      title: 'Każda figura ma punkty',
      text: 'Szachiści liczą siłę figur w punktach. Dzięki temu wiesz, czy bicie się opłaca.',
      fen: '8/8/8/8/PNBRQK2/8/8/8 w - - 0 1',
      frames: [
        { badges: {}, say: 'Oto twoja armia…', ms: 1200 },
        { badges: { a4: '1' }, marks: { a4: 'pulse' }, say: 'Pionek = 1 punkt', ms: 1300 },
        { badges: { a4: '1', b4: '3' }, marks: { b4: 'pulse' }, say: 'Skoczek = 3 punkty', ms: 1300 },
        { badges: { a4: '1', b4: '3', c4: '3' }, marks: { c4: 'pulse' }, say: 'Goniec = 3 punkty', ms: 1300 },
        { badges: { a4: '1', b4: '3', c4: '3', d4: '5' }, marks: { d4: 'pulse' }, say: 'Wieża = 5 punktów', ms: 1300 },
        { badges: { a4: '1', b4: '3', c4: '3', d4: '5', e4: '9' }, marks: { e4: 'pulse' }, say: 'Hetman = 9 punktów!', ms: 1400 },
        { badges: { a4: '1', b4: '3', c4: '3', d4: '5', e4: '9', f4: '∞' }, marks: { f4: 'pulse' }, say: 'Król jest bezcenny — bez niego przegrywasz.', ms: 2200 },
      ],
    },
    {
      title: 'Dobra wymiana',
      text: 'Wymiana jest dobra, gdy zabierasz więcej punktów, niż oddajesz. Skoczek (3) za wieżę (5) to zysk!',
      fen: '3k4/2r5/8/3N4/8/8/8/4K3 w - - 0 1',
      frames: [
        { arrows: [['d5', 'c7', 'g']], say: 'Skoczek może zbić wieżę…', ms: 1500 },
        { move: 'd5c7', badges: { c7: '+5' }, say: 'Zabieramy 5 punktów!', ms: 1500 },
        { move: 'd8c7', badges: { c7: '−3' }, say: 'Król zbija skoczka: oddajemy 3.', ms: 1500 },
        { say: 'Wynik: 5 − 3 = +2. Opłaciło się!', ms: 2500 },
      ],
    },
  ],
  exercises: [
    {
      kind: 'move',
      fen: '6k1/5pp1/7p/8/n2R3r/8/5PPP/6K1 w - - 0 1',
      task: 'Możesz zbić skoczka albo wieżę. Zbij to, co jest warte więcej!',
      solution: ['d4h4'],
      hint: 'Wieża jest warta 5, skoczek tylko 3.',
      why: 'Wieża (5) jest cenniejsza niż skoczek (3).',
    },
    {
      kind: 'move',
      fen: '4k3/3b1p2/8/4N3/2q5/8/8/6K1 w - - 0 1',
      task: 'Twój skoczek może zbić trzy różne rzeczy. Wybierz najcenniejszą!',
      solution: ['e5c4'],
      hint: 'Szukaj hetmana!',
      why: 'Hetman to aż 9 punktów — i nikt go nie broni.',
    },
    {
      kind: 'move',
      fen: '6k1/1b3ppp/n7/8/3PQ3/8/5PPP/6K1 b - - 0 1',
      task: 'Grasz czarnymi. Zbij najcenniejszą figurę białych!',
      solution: ['b7e4'],
      hint: 'Spójrz, dokąd celuje twój goniec.',
      why: 'Goniec zbija hetmana — +9 punktów!',
    },
    {
      kind: 'move',
      fen: '6k1/4pppp/3n4/p7/8/8/3Q1PPP/6K1 w - - 0 1',
      task: 'Jedna figura czarnych jest broniona, druga nie. Zbij tę, która stoi za darmo.',
      solution: ['d2a5'],
      hint: 'Skoczka d6 broni pionek e7. Gdybyś go zbił, stracisz hetmana!',
      why: 'Pionek a5 nie ma obrońcy. Hetmana za skoczka nigdy nie oddawaj.',
    },
  ],
};

const szach: Lesson = {
  id: 'szach',
  title: 'Szach! Trzy ratunki',
  icon: '🛡️',
  parent:
    'Dzieci często w panice uciekają królem. Uczymy kolejności: 1) czy mogę zbić atakującego? 2) czy mogę zasłonić tanią figurą? 3) dopiero potem ucieczka. To samo pytanie „co mnie atakuje?” będzie potem podstawą całej taktyki.',
  slides: [
    {
      title: 'Szach = atak na króla',
      text: 'Gdy twój król jest atakowany, musisz go od razu ratować. Są trzy sposoby: ZBIJ, ZASŁOŃ albo UCIEKNIJ.',
      fen: 'R3r1k1/8/8/8/8/8/8/4KB2 w - - 0 1',
      frames: [
        { arrows: [['e8', 'e1', 'r']], marks: { e1: 'bad' }, say: 'Czarna wieża daje szacha!', ms: 1800 },
        { arrows: [['e8', 'e1', 'r'], ['e1', 'd2', 'y']], marks: { e1: 'bad' }, say: '1. UCIEKNIJ królem…', ms: 1800 },
        { arrows: [['e8', 'e1', 'r'], ['f1', 'e2', 'y']], marks: { e1: 'bad' }, say: '2. ZASŁOŃ się inną figurą…', ms: 1800 },
        { arrows: [['e8', 'e1', 'r'], ['a8', 'e8', 'g']], marks: { e1: 'bad' }, say: '3. ZBIJ tego, kto atakuje!', ms: 1800 },
        { move: 'a8e8', say: 'Najlepiej zbić — szach znika, a ty zyskujesz wieżę!', ms: 2500 },
      ],
    },
    {
      title: 'Najpierw sprawdź bicie',
      text: 'Zawsze najpierw szukaj, czy da się zbić atakującego. Potem — czy zasłonić tanią figurą. Uciekaj, gdy nic innego nie działa.',
      fen: '6k1/5ppp/8/8/8/8/5PPP/R3q1K1 w - - 0 1',
      frames: [
        { arrows: [['e1', 'g1', 'r']], marks: { g1: 'bad' }, say: 'Hetman daje szacha. Król nie ma dokąd uciec…', ms: 2000 },
        { arrows: [['a1', 'e1', 'g']], say: '…ale wieża może zbić hetmana!', ms: 1600 },
        { move: 'a1e1', say: 'Uratowany i +9 punktów!', ms: 2400 },
      ],
    },
  ],
  exercises: [
    {
      kind: 'tap',
      fen: '4k3/8/3N4/8/8/8/8/4K3 b - - 0 1',
      task: 'Czarny król jest w szachu. Kliknij figurę, która daje szacha.',
      answer: ['d6'],
      hint: 'Skoczek skacze „literą L”.',
      why: 'Skoczek z d6 atakuje pole e8.',
    },
    {
      kind: 'move',
      fen: '6k1/5ppp/8/8/8/8/5PPP/R3q1K1 w - - 0 1',
      task: 'Szach! Uratuj króla najlepszym sposobem.',
      solution: ['a1e1'],
      hint: 'Czy ktoś może zbić hetmana?',
      why: 'Zbicie atakującego to najlepszy ratunek.',
    },
    {
      kind: 'move',
      fen: 'rnbqk1nr/pppp1ppp/4p3/8/1b1PP3/8/PPP2PPP/RNBQKBNR w KQkq - 1 3',
      task: 'Goniec daje szacha. Zasłoń się — ale nie hetmanem!',
      solution: [['c2c3', 'b1c3', 'c1d2', 'b1d2']],
      hint: 'Postaw coś na linii między gońcem a królem.',
      why: 'Najlepsze jest c3 — pionek zasłania i jeszcze atakuje gońca!',
    },
    {
      kind: 'move',
      fen: '6k1/5ppp/8/8/8/8/5PP1/r5K1 w - - 0 1',
      task: 'Szach od wieży. Nie da się zbić ani zasłonić. Uciekaj!',
      solution: ['g1h2'],
      hint: 'Które pole obok króla nie jest atakowane?',
      why: 'Wolne pole h2 uratowało króla. Takie okienko to „luft”.',
    },
  ],
};

// ---------------------------------------------------------------- 2. Mat
const ostatniaLinia: Lesson = {
  id: 'ostatnia',
  title: 'Mat na ostatniej linii',
  icon: '🏁',
  parent:
    'Mat na ostatniej linii to najczęstszy sposób wygrywania (i przegrywania) partii na poziomie początkującym. Warto wyrobić nawyk: gdy król jest schowany za trzema pionkami, w spokojnej chwili zrobić mu „okienko” (h3 / h6).',
  slides: [
    {
      title: 'Mat!',
      text: 'Mat to szach, przed którym nie ma ratunku. Kto da mata — wygrywa!',
      fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
      frames: [
        { marks: { f7: 'hint', g7: 'hint', h7: 'hint' }, say: 'Czarny król stoi za swoimi pionkami…', ms: 2000 },
        { arrows: [['d1', 'd8', 'g']], say: 'Wieża jedzie na ostatnią linię…', ms: 1500 },
        { move: 'd1d8', marks: { g8: 'bad', f7: 'hint', g7: 'hint', h7: 'hint' }, say: 'MAT! Własne pionki zamknęły króla w pułapce.', ms: 3000 },
      ],
    },
    {
      title: 'Jak się bronić? Okienko!',
      text: 'Przesuń pionek przed królem o jedno pole. Król dostaje okienko do ucieczki.',
      fen: '6k1/5pp1/7p/8/8/8/5PPP/3R2K1 w - - 0 1',
      frames: [
        { marks: { h7: 'good' }, say: 'Pionek h6 zrobił okienko na h7.', ms: 2000 },
        { move: 'd1d8', say: 'Szach…', ms: 1200 },
        { move: 'g8h7', marks: { h7: 'good' }, say: '…ale król ucieka przez okienko. To nie mat!', ms: 2800 },
      ],
    },
  ],
  exercises: [
    { kind: 'move', fen: '6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1', task: 'Daj mata w jednym ruchu!', solution: ['e1e8'], anyMate: true, hint: 'Wieża na ostatnią linię!' },
    { kind: 'move', fen: '3r2k1/8/8/8/8/8/5PPP/6K1 b - - 0 1', task: 'Grasz czarnymi. Daj mata!', solution: ['d8d1'], anyMate: true, hint: 'Biały król też jest zamknięty przez swoje pionki.' },
    {
      kind: 'move',
      fen: '3r2k1/5ppp/8/8/8/8/5PPP/3RR1K1 w - - 0 1',
      task: 'Czarna wieża pilnuje ostatniej linii. Pozbądź się jej i daj mata!',
      solution: ['d1d8'],
      anyMate: true,
      hint: 'Zbij strażnika!',
      why: 'Zbicie z szachem — i nikt nie może odbić.',
    },
    { kind: 'move', fen: '6k1/5ppp/8/8/8/5Q2/5PPP/3R2K1 w - - 0 1', task: 'Znajdź mata! (są nawet dwa)', solution: [['d1d8', 'f3a8']], anyMate: true, hint: 'Ostatnia linia jest pusta.' },
  ],
};

const pocalunek: Lesson = {
  id: 'pocalunek',
  title: 'Pocałunek hetmana',
  icon: '💋',
  parent:
    'Mat hetmanem obok króla działa tylko wtedy, gdy hetmana ktoś broni. Dziecko powinno pytać: „czy król może zbić moją figurę?”. To pierwsza lekcja współpracy figur.',
  slides: [
    {
      title: 'Hetman tuż przy królu',
      text: 'Hetman obok króla przeciwnika daje mata — ale tylko wtedy, gdy ktoś go broni.',
      fen: '6k1/5p1p/5Qp1/8/3B4/8/8/6K1 w - - 0 1',
      frames: [
        { arrows: [['d4', 'g7', 'b']], say: 'Goniec pilnuje pola g7.', ms: 1800 },
        { move: 'f6g7', arrows: [['d4', 'g7', 'b']], marks: { g8: 'bad' }, say: 'Hetman wskakuje na g7. Król nie może go zbić. MAT!', ms: 3000 },
      ],
    },
    {
      title: 'Bez obrońcy nie działa',
      text: 'Jeśli nikt nie broni hetmana, król po prostu go zbije.',
      fen: '6k1/5p1p/5Qp1/8/8/8/8/6K1 w - - 0 1',
      frames: [
        { move: 'f6g7', say: 'Szach…', ms: 1300 },
        { move: 'g8g7', marks: { g7: 'bad' }, say: '…i król zjada hetmana. Ojej!', ms: 2800 },
      ],
    },
  ],
  exercises: [
    { kind: 'move', fen: '5rk1/5ppp/8/6NQ/8/8/8/6K1 w - - 0 1', task: 'Daj mata! Kto pomoże hetmanowi?', solution: ['h5h7'], anyMate: true, hint: 'Skoczek g5 pilnuje pola h7.' },
    { kind: 'move', fen: '6k1/8/8/8/6nq/8/5PP1/5RK1 b - - 0 1', task: 'Grasz czarnymi. Daj mata pocałunkiem!', solution: ['h4h2'], anyMate: true, hint: 'Twój skoczek broni pola h2.' },
    { kind: 'move', fen: '6k1/5p1p/5Qp1/8/3B4/8/8/6K1 w - - 0 1', task: 'Teraz sam: mat w jednym ruchu.', solution: ['f6g7'], anyMate: true, hint: 'Goniec broni pola g7.' },
    { kind: 'move', fen: 'k7/6Q1/1K6/8/8/8/8/8 w - - 0 1', task: 'Król pomaga hetmanowi. Daj mata pocałunkiem!', solution: ['g7b7'], anyMate: true, hint: 'Pole obok czarnego króla, którego broni twój król.' },
  ],
};

const wzory: Lesson = {
  id: 'wzory',
  title: 'Mat w jednym — wzory',
  icon: '🧩',
  parent:
    'Rozpoznawanie wzorców matowych to najszybszy sposób na poprawę gry. Każdy z tych układów warto pokazać dziecku na prawdziwej szachownicy i poprosić, żeby samo ustawiło podobny.',
  slides: [
    {
      title: 'Mat skoczkiem — zaduszony',
      text: 'Gdy król jest otoczony własnymi figurami, nawet sam skoczek może dać mata!',
      fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1',
      frames: [
        { marks: { g8: 'hint', g7: 'hint', h7: 'hint' }, say: 'Król nie ma ani jednego wolnego pola.', ms: 2000 },
        { move: 'g5f7', marks: { h8: 'bad' }, arrows: [['f7', 'h8', 'r']], say: 'Skoczek skacze na f7. MAT ZADUSZONY!', ms: 3000 },
      ],
    },
    {
      title: 'Drabina z dwóch wież',
      text: 'Dwie wieże na zmianę dają szacha i spychają króla na brzeg — jak po szczeblach drabiny.',
      fen: '8/8/8/4k3/R7/8/8/1R5K w - - 0 1',
      frames: [
        { move: 'b1b5', say: 'Szach! Król musi iść w górę.', ms: 1200 },
        { move: 'e5e6', ms: 900 },
        { move: 'a4a6', say: 'Druga wieża — znowu szach.', ms: 1200 },
        { move: 'e6e7', ms: 900 },
        { move: 'b5b7', say: 'I jeszcze raz…', ms: 1200 },
        { move: 'e7e8', ms: 900 },
        { move: 'a6a8', marks: { e8: 'bad' }, say: 'MAT na ostatniej linii!', ms: 3000 },
      ],
    },
  ],
  exercises: [
    { kind: 'move', fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1', task: 'Mat zaduszony — znajdź go!', solution: ['g5f7'], anyMate: true, hint: 'Skoczek.' },
    { kind: 'move', fen: 'k7/8/1K6/8/8/8/8/7R w - - 0 1', task: 'Wieża i król. Daj mata!', solution: ['h1h8'], anyMate: true, hint: 'Ostatnia linia.' },
    { kind: 'move', fen: '6k1/R7/8/8/8/8/8/1R4K1 w - - 0 1', task: 'Drabina: ostatni szczebel!', solution: ['b1b8'], anyMate: true, hint: 'Jedna wieża pilnuje 7. linii.' },
    { kind: 'move', fen: 'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2', task: 'Grasz czarnymi. Białe zagrały bardzo źle. Daj mata!', solution: ['d8h4'], anyMate: true, hint: 'Hetman i przekątna do białego króla.', why: 'To najkrótszy mat w szachach — „mat głupca”.' },
    { kind: 'move', fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR w KQkq - 4 4', task: 'Hetman i goniec celują w to samo pole. Mat!', solution: ['f3f7'], anyMate: true, hint: 'Pole f7 broni tylko król.' },
  ],
};

// ---------------------------------------------------------------- 3. Nie oddawaj za darmo
const wiszace: Lesson = {
  id: 'wiszace',
  title: 'Wiszące figury',
  icon: '🎯',
  parent:
    'Największy postęp u początkujących daje jedno pytanie zadawane przed każdym ruchem: „co atakuje przeciwnik i czy moje figury są bronione?”. W trybie gry włącz „okulary” — pokazują wiszące figury. Gdy dziecko zacznie je widzieć samo, wyłącz.',
  slides: [
    {
      title: 'Co to znaczy „wisi”?',
      text: 'Figura wisi, gdy przeciwnik może ją zbić, a nikt jej nie broni. Taką figurę można zjeść za darmo!',
      fen: '6k1/1p3ppp/2n5/4Nb2/8/8/6PP/5RK1 w - - 0 1',
      frames: [
        { arrows: [['e5', 'c6', 'r'], ['b7', 'c6', 'g']], say: 'Skoczek c6 jest atakowany, ale broni go pionek. Nie wisi.', ms: 2600 },
        { arrows: [['f1', 'f5', 'r']], marks: { f5: 'bad' }, say: 'Goniec f5 jest atakowany i NIKT go nie broni. Wisi!', ms: 2600 },
        { move: 'f1f5', say: 'Zjadamy za darmo.', ms: 2200 },
      ],
    },
    {
      title: 'Pytanie przed każdym ruchem',
      text: 'Zanim zagrasz, zapytaj: „Co atakuje przeciwnik? Czy moje figury są bronione?”. W grze możesz włączyć 👓 okulary — pokażą wiszące figury.',
      fen: 'r1bqkbnr/p1pp1ppp/2n5/1p2p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq b6 0 4',
      frames: [
        { arrows: [['b5', 'c4', 'r']], marks: { c4: 'bad' }, say: 'Uwaga! Pionek atakuje twojego gońca.', ms: 2400 },
        { marks: { c4: 'bad' }, say: 'Nikt go nie broni — trzeba go ratować!', ms: 2400 },
      ],
    },
  ],
  exercises: [
    {
      kind: 'tap',
      fen: '6k1/1p3ppp/2n5/4Nb2/8/8/6PP/5RK1 w - - 0 1',
      task: 'Kliknij figurę czarnych, która wisi.',
      answer: ['f5'],
      hint: 'Szukaj figury atakowanej, której nic nie broni.',
    },
    {
      kind: 'tap',
      fen: 'r1bqkbnr/p1pp1ppp/2n5/1p2p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq b6 0 4',
      task: 'Teraz odwrotnie: kliknij TWOJĄ (białą) figurę, która wisi.',
      answer: ['c4'],
      hint: 'Co atakuje czarny pionek b5?',
    },
    {
      kind: 'move',
      fen: 'r1bqkbnr/p1pp1ppp/2n5/1p2p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq b6 0 4',
      task: 'Uratuj gońca! (A może da się przy okazji coś zjeść?)',
      solution: [['c4b5', 'c4b3', 'c4e2', 'c4d5', 'c4d3', 'c4f1']],
      hint: 'Pionek b5 też nie ma obrońcy…',
      why: 'Najlepsze było Gxb5 — goniec ucieka i zjada pionka.',
    },
    {
      kind: 'tap',
      fen: 'r2qk2r/ppp2ppp/8/n7/6b1/7P/PPPB1PP1/R2QK2R w KQkq - 0 1',
      task: 'Czarne mają DWIE wiszące figury. Znajdź obie!',
      answer: ['a5', 'g4'],
      all: true,
      hint: 'Sprawdź, co atakują twój goniec, hetman i pionki.',
    },
    {
      kind: 'move',
      fen: 'r2qk2r/ppp2ppp/8/n7/6b1/7P/PPPB1PP1/R2QK2R w KQkq - 0 1',
      task: 'Zbij wiszącą figurę — ale uważaj, czy coś nie atakuje twojego hetmana!',
      solution: [['h3g4', 'd1g4']],
      hint: 'Goniec g4 atakuje twojego hetmana. Zbij najpierw jego!',
      why: 'Gdybyś zbił skoczka a5, czarny goniec zjadłby twojego hetmana.',
    },
  ],
};

const obrona: Lesson = {
  id: 'obrona',
  title: 'Ratuj swoje figury',
  icon: '🏃',
  parent:
    'Gdy figura jest atakowana, są trzy odpowiedzi: ucieczka, obrona albo kontratak/zbicie. Kluczowa reguła: jeśli atakuje TAŃSZA figura (np. pionek atakuje skoczka), obrona nic nie da — trzeba uciekać.',
  slides: [
    {
      title: 'Uciekaj, gdy atakuje pionek',
      text: 'Gdy twoją figurę atakuje tańsza figura, obrona nie pomoże. Trzeba uciekać!',
      fen: '4k3/8/8/4p3/3N4/8/2P5/4K3 w - - 0 1',
      frames: [
        { arrows: [['e5', 'd4', 'r']], marks: { d4: 'bad' }, say: 'Pionek (1) atakuje skoczka (3).', ms: 2000 },
        { arrows: [['e5', 'd4', 'r'], ['c2', 'c3', 'y']], say: 'Obrona pionkiem? Czarne i tak zbiją: stracisz 3, zabierzesz 1.', ms: 2800 },
        { arrows: [['d4', 'f5', 'g']], say: 'Lepiej uciec w bezpieczne miejsce!', ms: 1500 },
        { move: 'd4f5', say: 'Skoczek uratowany.', ms: 2000 },
      ],
    },
    {
      title: 'Albo zbij napastnika',
      text: 'Najlepsza obrona to czasem zbicie tego, kto atakuje.',
      fen: 'r1bqkb1r/pppp1ppp/8/4n3/3P4/5Q2/PPP2PPP/RNB1KBNR w KQkq - 0 1',
      frames: [
        { arrows: [['e5', 'f3', 'r']], marks: { f3: 'bad' }, say: 'Skoczek atakuje hetmana!', ms: 2000 },
        { arrows: [['d4', 'e5', 'g']], say: 'Ale pionek może zbić skoczka.', ms: 1600 },
        { move: 'd4e5', say: 'Problem rozwiązany i +3 punkty.', ms: 2400 },
      ],
    },
  ],
  exercises: [
    {
      kind: 'move',
      fen: 'rn1qkb1r/ppp1ppp1/5n1p/3p1bB1/3P4/2N5/PPP1PPPP/R2QKBNR w KQkq - 0 5',
      task: 'Pionek h6 atakuje twojego gońca. Uratuj go!',
      solution: [['g5h4', 'g5f4', 'g5e3', 'g5d2', 'g5c1', 'g5f6']],
      hint: 'Gońca nie warto bronić — atakuje go pionek.',
      why: 'Goniec uciekł. Bicie Gxf6 (goniec za skoczka) też jest w porządku.',
    },
    {
      kind: 'move',
      fen: 'r1b1kbnr/pppp1ppp/2n5/3q4/8/2N5/PPPP1PPP/R1BQKBNR b KQkq - 1 4',
      task: 'Grasz czarnymi. Skoczek atakuje twojego hetmana! Uciekaj w bezpieczne miejsce.',
      solution: [['d5a5', 'd5e6', 'd5e5', 'd5d6', 'd5d4', 'd5c5', 'd5f5', 'd5g5']],
      hint: 'Sprawdź, czy nowe pole nie jest atakowane.',
    },
    {
      kind: 'move',
      fen: 'r1bqkb1r/pppp1ppp/8/4n3/3P4/5Q2/PPP2PPP/RNB1KBNR w KQkq - 0 1',
      task: 'Skoczek atakuje hetmana. Rozwiąż to najlepiej!',
      solution: ['d4e5'],
      hint: 'Czy możesz zbić napastnika?',
      why: 'Zbicie skoczka pionkiem (dxe5) jest najlepsze: hetman bezpieczny i +3.',
    },
    {
      kind: 'move',
      fen: 'rnbqkb1r/pppppppp/5n2/8/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 1 2',
      task: 'Skoczek atakuje pionka e4. Obroń go albo przegoń skoczka!',
      solution: [['b1c3', 'd2d3', 'e4e5', 'f1d3', 'd1e2', 'd1f3', 'f2f3']],
      hint: 'Możesz postawić obrońcę albo ruszyć pionkiem do przodu.',
      why: 'Każdy z tych ruchów jest dobry. Nc3 dodatkowo rozwija figurę, a e5 przegania skoczka.',
    },
  ],
};

// ---------------------------------------------------------------- 4. Otwarcie
const zasady: Lesson = {
  id: 'zasady',
  title: 'Trzy złote zasady otwarcia',
  icon: '🏰',
  parent:
    'Na tym etapie nie ucz debiutów na pamięć. Wystarczą trzy zasady: centrum, rozwój lekkich figur, roszada. Plus jedna przestroga: nie wyprowadzaj hetmana za wcześnie i nie ruszaj tej samej figury kilka razy.',
  slides: [
    {
      title: '1. Centrum',
      text: 'Postaw pionki na środku planszy (e4, d4). Ze środka figury widzą najwięcej pól.',
      fen: START,
      frames: [
        { marks: { d4: 'pulse', e4: 'pulse', d5: 'pulse', e5: 'pulse' }, say: 'Te cztery pola to centrum.', ms: 2000 },
        { move: 'e2e4', say: '1.e4 — pionek w centrum…', ms: 1300 },
        { arrows: [['f1', 'b5', 'g'], ['d1', 'h5', 'g']], say: '…i otwiera drogę gońcowi i hetmanowi.', ms: 2400 },
      ],
    },
    {
      title: '2. Rozwój figur',
      text: 'Wyprowadź skoczki i gońce, zanim ruszysz hetmana. Skoczek w środku jest silny, na brzegu — smutny.',
      fen: '8/8/8/8/3N4/8/8/8 w - - 0 1',
      frames: [
        { marks: { c6: 'good', e6: 'good', b5: 'good', f5: 'good', b3: 'good', f3: 'good', c2: 'good', e2: 'good' }, say: 'Skoczek w centrum: 8 pól!', ms: 2400 },
        { fen: '8/8/8/8/N7/8/8/8 w - - 0 1', marks: { b6: 'bad', c5: 'bad', c3: 'bad', b2: 'bad' }, say: 'Skoczek na brzegu: tylko 4 pola.', ms: 2400 },
      ],
    },
    {
      title: '3. Roszada',
      text: 'Schowaj króla w rogu za pionkami, a wieżę wprowadź do gry. Wszystko jednym ruchem!',
      fen: 'r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 5',
      frames: [
        { marks: { f1: 'hint', g1: 'hint' }, say: 'Między królem a wieżą jest pusto.', ms: 1800 },
        { move: 'e1g1', say: 'Roszada! Król bezpieczny, wieża gotowa do walki.', ms: 2800 },
      ],
    },
  ],
  exercises: [
    {
      kind: 'move',
      fen: START,
      task: 'Pierwszy ruch partii! Zagraj zgodnie z zasadą centrum albo rozwoju.',
      solution: [['e2e4', 'd2d4', 'g1f3', 'b1c3', 'c2c4']],
      hint: 'Pionek na środek albo skoczek w stronę centrum.',
      why: 'Świetnie! e4, d4 i Nf3 to ulubione ruchy mistrzów.',
    },
    {
      kind: 'move',
      fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2',
      task: 'Wyprowadź skoczka tak, żeby atakował czarnego pionka e5.',
      solution: ['g1f3'],
      hint: 'Skoczek z g1.',
    },
    {
      kind: 'move',
      fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
      task: 'Rozwiń gońca na aktywne pole.',
      solution: [['f1c4', 'f1b5']],
      hint: 'Goniec z f1 — jak najdalej do przodu.',
      why: 'Goniec na c4 celuje w słabe pole f7!',
    },
    {
      kind: 'move',
      fen: 'r1bqk2r/ppp2ppp/2np1n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 5',
      task: 'Schowaj króla w bezpieczne miejsce!',
      solution: ['e1g1'],
      hint: 'Przesuń króla o dwa pola w stronę wieży.',
    },
    {
      kind: 'tap',
      fen: 'rnbqkbnr/pppppppp/8/8/4P3/N4N2/PPPP1PPP/R1BQKB1R b KQkq - 0 1',
      task: 'Który biały skoczek stoi lepiej? Kliknij go.',
      answer: ['f3'],
      hint: 'Skoczek na brzegu jest smutny.',
    },
  ],
};

const szewczyk: Lesson = {
  id: 'szewczyk',
  title: 'Uwaga na mat szewczyka',
  icon: '👞',
  parent:
    'Mat szewczyka (Qh5/Bc4 na f7) to pułapka, na którą łapie się prawie każdy początkujący. Dziecko musi znać zarówno atak, jak i obronę (g6 / Qe7, a po Qf3 — Nf6). Pokaż też, że hetman wyprowadzony za wcześnie bywa przeganiany.',
  slides: [
    {
      title: 'Słaby punkt: f7',
      text: 'Na początku partii pole f7 broni tylko czarny król. To ulubiony cel ataku!',
      fen: START,
      frames: [
        { marks: { f7: 'bad' }, say: 'Pole f7 (a u białych f2) jest najsłabsze.', ms: 2200 },
        { move: 'e2e4', ms: 700 },
        { move: 'e7e5', ms: 700 },
        { move: 'f1c4', arrows: [['c4', 'f7', 'r']], ms: 1200 },
        { move: 'b8c6', ms: 700 },
        { move: 'd1h5', arrows: [['c4', 'f7', 'r'], ['h5', 'f7', 'r']], say: 'Hetman i goniec celują w f7!', ms: 1800 },
        { move: 'g8f6', say: 'Czarne nie zauważyły…', ms: 1300 },
        { move: 'h5f7', marks: { e8: 'bad' }, say: 'MAT SZEWCZYKA!', ms: 3000 },
      ],
    },
    {
      title: 'Jak się bronić',
      text: 'Gdy hetman stoi na h5, zagraj g6 — przeganiasz hetmana. Gdy wróci na f3, zasłoń f7 skoczkiem.',
      fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3',
      frames: [
        { arrows: [['c4', 'f7', 'r'], ['h5', 'f7', 'r']], say: 'Groźba mata na f7!', ms: 1800 },
        { move: 'g7g6', arrows: [['g6', 'h5', 'g']], say: 'g6! Pionek atakuje hetmana.', ms: 1800 },
        { move: 'h5f3', arrows: [['f3', 'f7', 'r']], say: 'Hetman wraca i znowu celuje w f7…', ms: 1800 },
        { move: 'g8f6', say: '…ale skoczek f6 zasłania. Czarne są bezpieczne i rozwijają figury!', ms: 3000 },
      ],
    },
  ],
  exercises: [
    {
      kind: 'move',
      fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3',
      task: 'Grasz czarnymi. Białe grożą matem na f7. Obroń się!',
      solution: [['g7g6', 'd8e7', 'd8f6']],
      hint: 'Możesz przegonić hetmana pionkiem albo bronić f7 hetmanem.',
      why: 'Najlepsze jest g6 — obrona z atakiem na hetmana.',
    },
    { kind: 'move', fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', task: 'Czarne popełniły błąd. Daj mata!', solution: ['h5f7'], anyMate: true, hint: 'Pole f7.' },
    {
      kind: 'move',
      fen: 'r1bqkbnr/pppp1p1p/2n3p1/4p3/2B1P3/5Q2/PPPP1PPP/RNB1K1NR b KQkq - 1 4',
      task: 'Hetman wrócił na f3 i znowu celuje w f7. Zasłoń się skoczkiem!',
      solution: ['g8f6'],
      hint: 'Postaw skoczka na linii f.',
    },
    {
      kind: 'move',
      fen: 'rnbqkbnr/pppp1ppp/8/4p2Q/4P3/8/PPPP1PPP/RNB1KBNR b KQkq - 1 2',
      task: 'Hetman wyszedł bardzo wcześnie i atakuje pionka e5. Obroń go, rozwijając figurę.',
      solution: [['b8c6']],
      hint: 'Skoczek z b8.',
      why: 'Nc6 broni e5 i rozwija figurę. Hetman białych nic nie osiągnął.',
    },
  ],
};

// ---------------------------------------------------------------- 5. Taktyka
const widelki: Lesson = {
  id: 'widelki',
  title: 'Widełki',
  icon: '🍴',
  parent:
    'Widełki (podwójny atak) to najważniejszy motyw taktyczny. Najgroźniejszy jest skoczek, bo jego atak trudno przewidzieć. Pytanie pomocnicze: „czy jakaś moja figura może zaatakować dwie rzeczy naraz?”.',
  slides: [
    {
      title: 'Jedna figura, dwa ataki',
      text: 'Widełki to atak na dwie figury jednocześnie. Przeciwnik uratuje tylko jedną!',
      fen: 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1',
      frames: [
        { move: 'b5c7', arrows: [['c7', 'e8', 'r'], ['c7', 'a8', 'r']], say: 'Skoczek atakuje króla i wieżę naraz!', ms: 2200 },
        { move: 'e8d7', say: 'Król musi uciekać…', ms: 1300 },
        { move: 'c7a8', say: '…a skoczek zjada wieżę. +5!', ms: 2600 },
      ],
    },
    {
      title: 'Pionek też potrafi!',
      text: 'Nawet zwykły pionek może zrobić widełki.',
      fen: '4k3/8/8/2n1b3/8/8/3P4/4K3 w - - 0 1',
      frames: [
        { move: 'd2d4', arrows: [['d4', 'c5', 'r'], ['d4', 'e5', 'r']], say: 'Pionek atakuje skoczka i gońca!', ms: 2600 },
      ],
    },
  ],
  exercises: [
    { kind: 'move', fen: '4k3/1q6/8/8/4N3/8/8/4K3 w - - 0 1', task: 'Zrób widełki skoczkiem: król i hetman!', solution: ['e4d6'], hint: 'Szukaj pola, z którego skoczek zaatakuje e8 i b7.' },
    { kind: 'move', fen: '6k1/5ppp/8/8/3n4/8/5PPP/2R3K1 b - - 0 1', task: 'Grasz czarnymi. Widełki na króla i wieżę!', solution: ['d4e2'], hint: 'Skoczek z szachem.' },
    { kind: 'move', fen: 'r5k1/6pp/8/8/8/8/5PPP/3Q2K1 w - - 0 1', task: 'Hetman też umie robić widełki. Szach i atak na wieżę!', solution: ['d1d5'], hint: 'Przekątne!' },
    { kind: 'move', fen: '4k3/8/8/1r1n4/8/2P5/8/4K3 w - - 0 1', task: 'Widełki pionkiem!', solution: ['c3c4'], hint: 'Pionek bije na ukos.' },
  ],
};

const zwiazanie: Lesson = {
  id: 'zwiazanie',
  title: 'Związanie',
  icon: '📌',
  parent:
    'Związana figura nie może (lub nie powinna) się ruszyć, bo odsłoniłaby cenniejszą figurę. Najlepszy plan: zaatakować związaną figurę jeszcze raz, najlepiej pionkiem.',
  slides: [
    {
      title: 'Przyklejona figura',
      text: 'Związanie: figura nie może się ruszyć, bo za nią stoi król (albo coś cenniejszego).',
      fen: '4k3/8/2n5/1B6/8/8/8/4K3 w - - 0 1',
      frames: [
        { arrows: [['b5', 'e8', 'r']], marks: { c6: 'hint' }, say: 'Goniec celuje przez skoczka w króla.', ms: 2200 },
        { arrows: [['b5', 'e8', 'r']], marks: { c6: 'bad' }, say: 'Skoczek jest „przyklejony” — gdyby uciekł, król byłby w szachu.', ms: 2800 },
      ],
    },
    {
      title: 'Atakuj związaną figurę',
      text: 'Związana figura nie ucieknie. Zaatakuj ją pionkiem!',
      fen: '4k3/8/2n5/1B6/3P4/8/8/4K3 w - - 0 1',
      frames: [
        { arrows: [['b5', 'e8', 'r']], ms: 1200 },
        { move: 'd4d5', arrows: [['d5', 'c6', 'g'], ['b5', 'e8', 'r']], say: 'Pionek atakuje skoczka, a ten nie może uciec!', ms: 2800 },
      ],
    },
  ],
  exercises: [
    { kind: 'tap', fen: '4k3/8/8/4n3/8/8/8/4RK2 w - - 0 1', task: 'Która figura czarnych jest związana? Kliknij ją.', answer: ['e5'], hint: 'Spójrz na linię wieży.' },
    { kind: 'move', fen: 'r1bqkbnr/ppp2ppp/2np4/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 0 4', task: 'Zwiąż skoczka c6 z królem!', solution: ['f1b5'], hint: 'Goniec na tej samej przekątnej co skoczek i król.' },
    {
      kind: 'move',
      fen: '4k3/8/3p4/4n3/8/8/5P2/4R1K1 w - - 0 1',
      task: 'Skoczek jest związany. Zaatakuj go pionkiem!',
      solution: ['f2f4'],
      hint: 'Wieżą nie bij — skoczka broni pionek d6.',
      why: 'Skoczek nie może uciec — wygrasz go za pionka.',
    },
    { kind: 'move', fen: '4kb2/8/8/8/8/8/3N4/4K3 b - - 0 1', task: 'Grasz czarnymi. Zwiąż białego skoczka z królem.', solution: ['f8b4'], hint: 'Goniec na przekątną e1–a5.' },
  ],
};

const mat2: Lesson = {
  id: 'mat2',
  title: 'Mat w dwóch ruchach',
  icon: '🧠',
  parent:
    'Mat w dwóch uczy myślenia o odpowiedzi przeciwnika („co on zrobi po moim ruchu?”). Zachęcaj do szukania szachów, bić i groźb — w tej kolejności.',
  slides: [
    {
      title: 'Pomyśl dwa ruchy do przodu',
      text: 'Czasem mata nie ma od razu. Pierwszy ruch przygotowuje pułapkę, drugi ją zatrzaskuje. Najpierw sprawdzaj szachy!',
      fen: 'r6k/6pp/7N/8/8/1Q6/8/6K1 w - - 0 1',
      frames: [
        { arrows: [['b3', 'g8', 'y'], ['h6', 'g8', 'b']], say: 'Hetman może dać szacha na g8. Skoczek broni tego pola.', ms: 2400 },
        { move: 'b3g8', say: 'Hetman się poświęca!', ms: 1400 },
        { move: 'a8g8', say: 'Wieża musi zbić — król nie może.', ms: 1600 },
        { move: 'h6f7', marks: { h8: 'bad' }, say: 'Mat zaduszony!', ms: 3000 },
      ],
    },
  ],
  exercises: [
    { kind: 'move', fen: 'r6k/6pp/7N/8/8/1Q6/8/6K1 w - - 0 1', task: 'Mat w 2: poświęć hetmana!', solution: ['b3g8', 'a8g8', 'h6f7'], anyMate: true, hint: 'Szach na g8.' },
    { kind: 'move', fen: '6k1/8/8/8/8/8/R7/1R4K1 w - - 0 1', task: 'Mat w 2 drabiną z wież.', solution: [['a2a7', 'b1b7'], 'g8f8', ['b1b8', 'a7a8']], anyMate: true, hint: 'Najpierw zamknij 7. linię.' },
    { kind: 'move', fen: '6k1/8/8/8/1r6/r7/8/6K1 b - - 0 1', task: 'Grasz czarnymi. Mat w 2!', solution: [['b4b2', 'a3a2'], 'g1f1', ['a3a1', 'b2b1']], anyMate: true, hint: 'Zamknij 2. linię, potem ostatnia.' },
  ],
};

// ---------------------------------------------------------------- 6. Końcówki
const pionek: Lesson = {
  id: 'pionek',
  title: 'Pionek na hetmana',
  icon: '👑',
  parent:
    'Zasada kwadratu pozwala bez liczenia ocenić, czy król dogoni pionka. Druga reguła: przy pionku z królem — król idzie przed pionkiem. Pozycja „król na 6. linii przed pionkiem” wygrywa zawsze (poza pionkiem skrajnym).',
  slides: [
    {
      title: 'Przemiana',
      text: 'Pionek, który dojdzie do ostatniej linii, zamienia się w hetmana (albo inną figurę)!',
      fen: '4k3/1P6/8/8/8/8/8/4K3 w - - 0 1',
      frames: [
        { arrows: [['b7', 'b8', 'g']], say: 'Ostatni krok…', ms: 1400 },
        { move: 'b7b8q', marks: { b8: 'pulse' }, say: 'Nowy hetman!', ms: 2600 },
      ],
    },
    {
      title: 'Zasada kwadratu',
      text: 'Narysuj kwadrat od pionka do ostatniej linii. Jeśli król przeciwnika do niego nie wejdzie — nie dogoni pionka!',
      fen: '8/8/8/7k/2P5/8/8/K7 w - - 0 1',
      frames: [
        { area: 'c4:g8', say: 'To jest kwadrat pionka. Król na h5 jest poza nim!', ms: 2600 },
        { move: 'c4c5', area: 'c5:f8', say: 'Pionek idzie — kwadrat się zmniejsza.', ms: 1500 },
        { move: 'h5g6', area: 'c5:f8', ms: 1000 },
        { move: 'c5c6', area: 'c6:e8', ms: 1200 },
        { move: 'g6f7', area: 'c6:e8', ms: 1000 },
        { move: 'c6c7', area: 'c7:d8', ms: 1200 },
        { move: 'f7e7', area: 'c7:d8', ms: 1000 },
        { move: 'c7c8q', say: 'Król nie zdążył!', ms: 2600 },
      ],
    },
    {
      title: 'Król prowadzi pionka',
      text: 'Gdy pionek nie ucieknie sam, pomóż mu królem. Król idzie PRZED pionkiem i robi mu drogę.',
      fen: '3k4/8/3K4/3P4/8/8/8/8 w - - 0 1',
      frames: [
        { marks: { d6: 'good' }, say: 'Król przed pionkiem — to najlepsze ustawienie.', ms: 2200 },
        { move: 'd6e6', ms: 900 },
        { move: 'd8e8', ms: 900 },
        { move: 'd5d6', ms: 900 },
        { move: 'e8d8', ms: 900 },
        { move: 'd6d7', ms: 900 },
        { move: 'd8c7', ms: 900 },
        { move: 'e6e7', say: 'Król pilnuje pola przemiany…', ms: 1400 },
        { move: 'c7c6', ms: 800 },
        { move: 'd7d8q', say: '…i pionek zostaje hetmanem!', ms: 2600 },
      ],
    },
  ],
  exercises: [
    {
      kind: 'drill',
      fen: '8/8/8/7k/2P5/8/8/K7 w - - 0 1',
      task: 'Czarny król jest poza kwadratem. Przepchnij pionka na hetmana!',
      goal: 'promote',
      maxMoves: 8,
      bot: 2000,
      hint: 'Po prostu idź pionkiem do przodu.',
    },
    {
      kind: 'drill',
      fen: '3k4/8/3K4/3P4/8/8/8/8 w - - 0 1',
      task: 'Doprowadź pionka do przemiany. Król prowadzi!',
      goal: 'promote',
      maxMoves: 15,
      bot: 2000,
      hint: 'Król idzie obok/przed pionkiem i pilnuje pól przed nim. Uważaj na pata!',
    },
  ],
};

const kqk: Lesson = {
  id: 'kqk',
  title: 'Mat hetmanem i królem',
  icon: '♛',
  parent:
    'Mat hetmanem i królem to obowiązkowa umiejętność. Plan: hetman zamyka króla w coraz mniejszym „pudełku” (często ruchem „skoczkowym” względem króla), potem nasz król podchodzi i pomaga dać mata. Największe niebezpieczeństwo: pat.',
  slides: [
    {
      title: 'Hetman buduje pudełko',
      text: 'Hetman zamyka króla przeciwnika w coraz mniejszym pudełku. Sam nie da mata — musi pomóc twój król.',
      fen: '8/8/8/3k4/7Q/8/8/4K3 b - - 0 1',
      frames: [
        { area: 'a5:h8', say: 'Hetman zamknął króla w górnej części planszy.', ms: 2600 },
        { fen: '8/2k5/8/3Q4/8/8/8/4K3 b - - 0 1', area: 'a6:c8', say: 'Pudełko coraz mniejsze…', ms: 2400 },
      ],
    },
    {
      title: 'UWAGA: pat!',
      text: 'Jeśli król przeciwnika nie ma żadnego ruchu, ale NIE jest w szachu — to pat, czyli remis. Zawsze zostaw mu choć jedno pole!',
      fen: 'k7/8/1Q6/8/8/8/8/4K3 b - - 0 1',
      frames: [{ marks: { a8: 'hint', a7: 'bad', b7: 'bad', b8: 'bad' }, say: 'Czarne nie mają ruchu i nie są w szachu. PAT = remis!', ms: 3500 }],
    },
    {
      title: 'Król przychodzi z pomocą',
      text: 'Gdy król przeciwnika jest na brzegu, przyprowadź swojego króla. Potem hetman daje mata.',
      fen: 'k7/8/1QK5/8/8/8/8/8 w - - 0 1',
      frames: [
        { arrows: [['c6', 'b7', 'b']], say: 'Twój król broni pola b7.', ms: 2000 },
        { move: 'b6b7', marks: { a8: 'bad' }, say: 'MAT!', ms: 2800 },
      ],
    },
  ],
  exercises: [
    { kind: 'move', fen: 'k7/8/2K5/8/8/8/8/1Q6 w - - 0 1', task: 'Mat w jednym ruchu!', solution: ['b1b7'], anyMate: true, hint: 'Pole bronione przez twojego króla.' },
    { kind: 'move', fen: '7k/8/6K1/8/8/8/8/Q7 w - - 0 1', task: 'Mat w jednym ruchu!', solution: [['a1a8', 'a1g7']], anyMate: true, hint: 'Ostatnia linia albo pocałunek!' },
    {
      kind: 'drill',
      fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1',
      task: 'Zamatuj samotnego króla. Pamiętaj: pudełko, król pomaga, uważaj na pata!',
      goal: 'mate',
      maxMoves: 30,
      bot: 2000,
      hint: 'Ustaw hetmana „skokiem konika” od czarnego króla — to zamyka pudełko.',
    },
  ],
};

const wieze: Lesson = {
  id: 'wieze',
  title: 'Mat dwiema wieżami',
  icon: '🪜',
  parent:
    'Drabina dwiema wieżami to najprostszy mat ciężkimi figurami — nie potrzeba nawet króla. Ważne, by wieże trzymać daleko od króla przeciwnika, żeby ich nie zaatakował.',
  slides: [
    {
      title: 'Drabina',
      text: 'Jedna wieża pilnuje linii, druga daje szacha linię wyżej. Potem się zamieniają. Wieże trzymaj daleko od króla!',
      fen: '8/8/8/4k3/R7/8/8/1R5K w - - 0 1',
      frames: [
        { arrows: [['a4', 'h4', 'b']], say: 'Wieża a4 pilnuje 4. linii.', ms: 1800 },
        { move: 'b1b5', say: 'Szach!', ms: 1000 },
        { move: 'e5e6', ms: 800 },
        { move: 'a4a6', say: 'Szach!', ms: 1000 },
        { move: 'e6e7', ms: 800 },
        { move: 'b5b7', say: 'Szach!', ms: 1000 },
        { move: 'e7e8', ms: 800 },
        { move: 'a6a8', marks: { e8: 'bad' }, say: 'Mat!', ms: 2800 },
      ],
    },
  ],
  exercises: [
    {
      kind: 'drill',
      fen: '8/8/3k4/8/8/8/8/R3K2R w - - 0 1',
      task: 'Zamatuj króla dwiema wieżami!',
      goal: 'mate',
      maxMoves: 20,
      bot: 2000,
      hint: 'Jedna wieża pilnuje linii, druga daje szacha linię dalej. Gdy król podejdzie do wieży — przenieś ją na drugi koniec.',
    },
  ],
};

export const CHAPTERS: Chapter[] = [
  { id: 'c1', title: 'Rozgrzewka', color: '#5aa9e6', lessons: [wartosc, szach] },
  { id: 'c2', title: 'Mat!', color: '#e05252', lessons: [ostatniaLinia, pocalunek, wzory] },
  { id: 'c3', title: 'Nie oddawaj za darmo', color: '#f2a541', lessons: [wiszace, obrona] },
  { id: 'c4', title: 'Otwarcie', color: '#6fd06f', lessons: [zasady, szewczyk] },
  { id: 'c5', title: 'Taktyka', color: '#b07cf2', lessons: [widelki, zwiazanie, mat2] },
  { id: 'c6', title: 'Końcówki', color: '#f2c14e', lessons: [pionek, kqk, wieze] },
];

export const LESSONS: Lesson[] = CHAPTERS.flatMap((c) => c.lessons);
export const lessonById = (id: string) => LESSONS.find((l) => l.id === id);
