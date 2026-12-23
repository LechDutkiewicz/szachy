# Szachowa Przygoda ♞

Gra do nauki szachów dla dziecka (i rodzica): krok po kroku, przez grę, z krótką teorią pokazaną na animowanej szachownicy.

## Co jest w środku
- **Konto z wzorem 3×3** (jak blokada telefonu). Bez zalogowania nie da się grać. Można dodać kilka kont (np. dziecko i rodzic).
  Zapomniany wzór można zmienić po odpowiedzi na „pytanie dla rodzica”.
- **Droga nauki: 6 rozdziałów, 15 lekcji** — wartość figur, szach, maty (ostatnia linia, pocałunek hetmana, wzory, mat w 2),
  wiszące figury i obrona, zasady otwarcia i mat szewczyka, widełki i związanie, końcówki (pionek na hetmana, kwadrat, mat hetmanem i wieżami).
  Każda lekcja: animowana teoria → zadania (ruch, wskazanie pola, rozegranie końcówki z komputerem) → 1–3 gwiazdki.
  Kolejne lekcje odblokowują się po ukończeniu poprzednich. Każda ma notatkę „Dla rodzica” (ikona 👨‍👦).
- **Partia z komputerem, który dopasowuje się do gracza**: ranking (Elo) po każdej partii, przeciwnik ustawiany trochę poniżej
  rankingu gracza i łagodniejszy po serii porażek. Słabe boty „nie widzą” odpowiedzi i popełniają ludzkie błędy.
- **Trener w czasie partii**: Pomocnik ostrzega przed oddaniem figury (pokazuje strzałką, co zbije przeciwnik), „Okulary” podświetlają wiszące figury,
  podpowiedzi, cofanie ruchu. Po partii podsumowanie błędów i polecenie lekcji, która je trenuje.
- **Postęp zapisuje się w przeglądarce** (localStorage). W ustawieniach → „Dla rodzica” jest kopia zapasowa do pliku (przenoszenie na inne urządzenie).

## Uruchomienie lokalne
```bash
npm install
npm run dev
```

## Testy
`npm test` sprawdza wszystkie lekcje silnikiem: legalność animacji, poprawność rozwiązań, czy maty są matami, i podaje ruchy równie dobre jak zaakceptowane.

## GitHub Pages
Workflow `.github/workflows/pages.yml` buduje i publikuje grę po każdym pushu do `main`.
Jednorazowo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
Gra będzie pod adresem `https://<użytkownik>.github.io/szachy/`.

## Autorzy grafik
Figury: zestaw „cburnett” (Colin M.L. Burnett), licencja CC BY-SA 3.0, pobrane z projektu lichess.
