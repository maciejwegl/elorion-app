# Elorion — instrukcje dla agenta

## Ścieżka do pierwotnego projektu (vanilla JS) — NIE ZGADUJ INNEJ
`C:\Users\CP24\Documents\Programowanie\components\banking_dashboard`

- Stan: `js\state\` (appState.js, store.js, reducer.js, actions.js)
- Dane/API (MockAPI): `js\data\api.js`
- Widoki: `js\views\`, funkcje: `js\features\`
- To NIE jest `Bank_Web_App` ani żaden inny katalog w `projekty_wlasne`.

## Zasady pracy
- Zmieniaj tylko to, o co użytkownik prosi. Nie rozszerzaj zakresu na inne komponenty.
- Nic nie modyfikuj bez akceptacji użytkownika; najpierw omów, potem implementuj.
- Kod ma być prosty i czytelny (poziom junior). Bez zbędnych abstrakcji, AbortController, walidacji mocków itp.
- `TransferForm.tsx` jest ZAMROŻONY (działa) — nie ruszać bez wyraźnej zgody.
- Zachowuj obecny wygląd (HTML/CSS/klasy) i reguły biznesowe z pierwotnego projektu.

## Docelowy stack (zatwierdzony)
- Frontend: React + TypeScript + Vite
- Stan klienta: **Redux Toolkit** (tylko współdzielony stan procesów, np. draft transferu/pożyczki, filtry)
- Dane z backendu: **TanStack Query** (`@tanstack/react-query`) — jedyny cache danych serwerowych (konta, transakcje, produkty, płatności). Nie kopiować ich do Reduxa.
- Routing/aktualny widok i krok: React Router
- Stan lokalny UI (dropdown, pola formularza): `useState`
- Backend: Node.js + TypeScript + Express; baza: PostgreSQL (`pg`, jawny SQL, bez ORM)
- Tymczasowo dane z MockAPI przez `fetchAccounts()`; po powstaniu backendu zmienia się tylko warstwa `services/`.

## Zasady architektury danych
- Nigdy nie pobieramy danych wszystkich użytkowników.
- Logowanie: frontend wysyła dane do backendu, backend uwierzytelnia (sesja, np. cookie HttpOnly). Brak tokenów/cache'u wrażliwych danych w `localStorage`.
- Po logowaniu pobieramy tylko niezbędne minimum, osobnymi endpointami, per widok.
- Walidacja i wykonanie operacji (executeTransfer, executeLoan, rollback) po stronie backendu; frontend tylko wyświetla status i wynik oraz robi walidację UX.
- Zapisy = `useMutation` + `invalidateQueries`; wylogowanie = `queryClient.clear()`.
