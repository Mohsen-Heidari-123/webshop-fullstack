# GameZone: webbshop (React + TypeScript)

Frontend till webbshopen **GameZone**, en gamingbutik med produkter, varukorg, kassa, inloggning och adminsida.

API och databas finns här: [webshop-api](https://github.com/Mohsen-Heidari-123/webshop-api)

## Funktioner

- Produktlista som hämtas från API:t, med sökfält
- Varukorg med ändra antal, ta bort och totalsumma (sparas i webbläsaren)
- Kassa där en inloggad kund lägger sin beställning
- Registrering och inloggning (JWT)
- Tack-sida med ordernummer
- "Mina ordrar": kundens orderhistorik
- Adminsida där admin lägger till, ändrar och tar bort produkter
- Meddelanderuta när något läggs i varukorgen
- Responsiv design

## Teknik

React 19, TypeScript, Vite, React Router, Context API (inloggning), CSS

## Kom igång

Du behöver Node.js 20 eller senare och en körande [webshop-api](https://github.com/Mohsen-Heidari-123/webshop-api).

1. Installera paket:

   ```
   npm install
   ```

2. (Valfritt) Om API:t inte körs på `http://localhost:3000`: kopiera `.env.example` till `.env.local` och ändra `VITE_API_URL`.

3. Starta:

   ```
   npm run dev
   ```

   Öppna adressen som visas i terminalen, vanligtvis `http://localhost:5173`.

## Sidor

| Adress | Sida | Åtkomst |
|---|---|---|
| `/` | Produkter | Alla |
| `/cart` | Varukorg | Alla |
| `/login` | Logga in / skapa konto | Alla |
| `/checkout` | Kassa | Inloggad |
| `/thanks/:orderId` | Tack-sida | Efter köp |
| `/orders` | Mina ordrar | Inloggad |
| `/admin` | Hantera produkter | Admin |

## Projektstruktur

```
src/
  components/   Header, ProductList, ProductCard, SearchBar, Cart, Toast
  pages/        LoginPage, CheckoutPage, ThanksPage, OrdersPage, AdminPage
  context/      AuthContext (inloggning och roll)
  config.ts     API-adressen
  types.ts      TypeScript-typer
  App.tsx       sidor (routes) och varukorgens logik
```

## Vad jag lärde mig

- Dela upp ett gränssnitt i komponenter med props och state
- Hämta data med `fetch`, `async/await` och hantera laddning och fel
- Routing med React Router, inklusive skyddade sidor
- Hantera inloggning med Context API och JWT
- Samarbete mellan frontend och ett eget API med MySQL