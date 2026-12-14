# Astral Realms — frontend (web)

Klient webowy gry **Astral Realms** napisany w React 18 + Vite. Korzysta wyłącznie z endpointów,
które istnieją w backendzie Spring Boot z tego repozytorium (`src/main/java/HubertRoszyk/company/controller`).
Styl (neonowy cyan `#5af5ff`, ciemne panele ze ściętymi rogami, tło kosmosu) i 24 grafiki planet
pochodzą z dotychczasowego klienta `web-astral-realms`; grafiki planet zmniejszono do 512 px (webp).

## Uruchomienie

```bash
cd frontend
npm install
npm run dev          # http://localhost:3000, proxy API -> http://localhost:8080
```

Backend musi działać na porcie 8080 (`mvn spring-boot:run` w katalogu głównym). Adres backendu można
zmienić w `.env.local` (`VITE_BACKEND_URL`), patrz `.env.example`.

Inne skrypty: `npm run build` (produkcja do `dist/`), `npm test` (testy reguł gry, Vitest).

### Logowanie

* **Google (Firebase)** — ten sam projekt `astral-realms` co poprzedni klient. Sesja Firebase przeżywa
  odświeżenie strony.
* **Logowanie lokalne (tylko nazwa)** — włączone domyślnie w `npm run dev` (`VITE_ENABLE_DEV_LOGIN`),
  wygodne do testów kilku graczy w różnych przeglądarkach. W buildzie produkcyjnym domyślnie wyłączone.

Oba sposoby kończą się wywołaniem `UserController.loginUser`, który zwraca użytkownika z backendu.

## Ekrany

| Ekran | Co zawiera |
| --- | --- |
| Logowanie | logo, Google / logowanie lokalne |
| Menu | lista galaktyk (gracze x/y, tempo), Join / Enter / Full, modal „Create new galaxy!” (nazwa, 2–8 graczy, tempo FAST / MODERATE / SLOW) |
| Galaktyka | mapa z przesuwaniem i zoomem (kółko, pinch, przyciski), obwódki planet: twoje / innych graczy / neutralne, panel imperium (planety, flota, nadchodzące zdarzenia), pasek: punkty przemysłu, punkty nauki, licznik cyklu |
| Planeta – Overview | statystyki z ikonami i wariantami (produkcja / magazyn / mnożnik / pojemność / poziom), przejęcie pierwszej planety |
| Planeta – Buildings | „hall” w stylu Heroes: jedna karta na slot budowy, ilustracje SVG budynków, koszt i czas budowy, ulepszanie |
| Planeta – Fleet | zadokowane statki, załadunek / rozładunek przemysłu i dywizji, wysyłanie frachtowców, ulepszanie, stocznia |
| Planeta – Army | dywizje wg poziomów, rekrutacja, ulepszanie wybranej liczby dywizji o poziom |
| Planeta – Attack | typ ataku (Battle / Pillage / Colonisation wg właściciela planety), planeta startowa, wybór statków, ETA |

Ikony zasobów mają główny symbol i mały wariant w prawym dolnym rogu, zgodnie z dokumentem designu
(`src/components/icons/ResourceIcon.jsx`). Ikony statków: frachtowiec handlowy, transportowiec wojskowy
oraz mały statek wojskowy (zarezerwowany na przyszłe podtypy).

## Mapa wywołań API

Wszystkie wywołania są w jednym pliku: `src/api/endpoints.js` (przy każdej funkcji nazwa metody kontrolera).

| Funkcja | Żądanie | Metoda backendu |
| --- | --- | --- |
| `loginUser` | `POST /user-controller/users` `{displayName, firebaseUId}` | `UserController.loginUser` |
| `getGalaxies` | `GET /galaxy-controller/galaxies` | `GalaxyController.getGalaxies` |
| `createGalaxy` | `POST /galaxy-controller/galaxies` `{galaxyName, maximalUserNumber, periodType}` | `GalaxyController.galaxyInit` |
| `connectToGalaxy` | `POST /galaxy-controller/users/{userId}/galaxies/{galaxyId}` | `GalaxyController.connectToGalaxy` |
| `getGalaxyPoints` | `GET /galaxy-points-controller/users/{userId}/galaxies/{galaxyId}` | `GalaxyPointsController.getGalaxyPoints` |
| `getTimeLeftInCycle` | `GET /timer-entity-controller/galaxy/{galaxyId}` | `TimerEntityController.getTimeLeftInCycle` |
| `getTimerActions` | `GET /timer-action-controller/timer-action/galaxy/{galaxyId}` | `TimerActionController.getTimerActions` |
| `claimPlanet` | `POST /binder/user/{userId}/planet/{planetId}` | `Binder.bindPlanetToUser` |
| `getPlanetPoints` | `GET /planet-points-controller/planets/{planetId}` | `PlanetPointsController.getPlanetPoints` |
| `getBuildingTypes` | `GET /building-controller/building-types` | `BuildingsController.getAllBuildingTypes` |
| `getBuildings` | `GET /building-controller/buildings/planets/{planetId}` | `BuildingsController.getBuildingListOnPlanet` |
| `buildBuilding` | `POST /building-controller/buildings` `{planetId, userId, buildingType}` | `BuildingsController.addBuilding` |
| `upgradeBuilding` | `PUT /building-controller/buildings/{buildingId}` | `BuildingsController.upgradeBuilding` |
| `buildArmy` | `POST /army-controller/army` `{planetId, level, amount}` | `ArmyController.addArmy` |
| `upgradeArmy` | `PUT /army-controller/army` `{planetId, level, amount}` | `ArmyController.upgradeArmy` |
| `getShipTypes` | `GET /industry-ship-controller/ship-types` | `ShipControllerInterface.getShipTypes` |
| `getAllShips` | `GET /industry-ship-controller/ship` | `ShipControllerInterface.getShips` |
| `getDockedShips` | `GET /{industry\|attack}-ship-controller/{SHIP_TYPE}/planet/{planetId}` | `ShipControllerInterface.getShipsByPlanetId` |
| `buildShip` | `POST /{…}-ship-controller/ship` `{shipType, planetId, userId, level}` | `ShipControllerInterface.buildShip` |
| `upgradeShip` | `PUT /{…}-ship-controller/ship/{shipId}` | `ShipControllerInterface.upgradeShip` |
| `loadShip` / `unloadShip` | `PUT /{…}-ship-controller/ship/{shipId}/load\|unload` — `{volume}` lub `{"1":n,…}` | `ShipControllerInterface.loadShip` / `unloadShip` |
| `sendShip` | `PUT /{…}-ship-controller/ship/{shipId}/planet/{destinationPlanetId}` | `ShipControllerInterface.sendShip` |
| `launchAttack` | `POST /attack-controller/battles` `{userId, attackPlanetId, defensePlanetId, attackShipsIdList, industryShipsIdList, attackType}` | `MovementController.armyMovement` |

Ceny pokazywane przed zakupem liczy `src/data/gameRules.js` tymi samymi wzorami co metody `getPrice()`
w `purchaseController` (`levelCostMultiplier = 1.5`, `armyCost = 10` z `game.properties`).

## Uwagi dotyczące backendu

Frontend nie zmienia backendu. Podczas testów end-to-end (backend na H2 w pamięci) wyszły rzeczy,
które warto poprawić po stronie API:

1. **CORS** — `@CrossOrigin("http://127.0.0.1:5500/")` na `galaxyInit` i `Binder` oraz `WebConfigure`
   (tylko `192.168.8.105:3000`) blokują przeglądarkę (403). W trybie dev proxy Vite usuwa nagłówek
   `Origin`, więc to nie przeszkadza; przy wdrożeniu trzeba ustawić właściwy origin.
2. **Budynki DEFENSE i ATTACK** — `BuildingPurchase.updatePointsIncome` nie ma dla nich strategii
   (zakomentowane), więc zakończenie budowy rzuca wyjątek w wątku timera i zatrzymuje zegar galaktyki.
   W UI są widoczne, ale zablokowane (`LOCKED_BUILDINGS` w `gameRules.js`) — wystarczy usunąć wpis po poprawce.
3. **Rekrutacja armii** — `ArmyPurchase.saveObject` ma zakomentowane dodawanie dywizji, więc `POST /army-controller/army`
   pobiera punkty, ale nie dodaje dywizji. Ulepszanie (`PUT`) działa.
4. **Po ataku** — usuwanie statku w wątku timera kończy się `DataIntegrityViolationException`
   (FK `attack_attack_ships` → `ship`), co również zatrzymuje zegar galaktyki.
5. **Licznik graczy** — przy działającym zegarze galaktyki lista galaktyk potrafi pokazać `0/N` mimo
   dołączonego gracza, więc blokada „Full” w menu może nie zadziałać.
6. **Cena nowego budynku** — `getPrice` liczy z poziomem sprzed zakupu (0), więc nowy budynek jest darmowy;
   UI pokazuje to zgodnie z backendem.
7. Timer serwera w trybie FAST tyka co 0,5 s (debug w `TimerEntityController.timerExecution`), a endpoint
   czasu cyklu liczy w godzinach — licznik w UI jest ograniczany do długości cyklu, a stan odświeżany co 5 s.
