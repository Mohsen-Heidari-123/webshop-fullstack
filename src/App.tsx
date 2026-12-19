// useState = Reacts minne. useEffect = kod som körs när något har ändrats.
import { useState, useEffect } from "react";

// Routes och Route väljer vilken sida som visas. Link är en klickbar länk.
import { Routes, Route, Link } from "react-router-dom";

import type { CartItem, Product } from "./types";

import Header from "./components/Header";
import SearchBar from "./components/SearchBar";
import ProductList from "./components/ProductList";
import Cart from "./components/Cart";

// Läser sparad korg från localStorage. Samma idé som loadCart i vanilla.
function loadCart(): CartItem[] {
  const saved = localStorage.getItem("cart");
  // Finns något sparat: gör om texten till en lista. Annars en tom lista.
  return saved ? JSON.parse(saved) : [];
}

function App() {
  // STATE 1: korgen.
  // cart = värdet just nu. setCart = funktionen som ändrar det.
  // loadCart skrivs UTAN () så att den bara körs en gång, vid start.
  const [cart, setCart] = useState<CartItem[]>(loadCart);

  // STATE 2: texten i sökrutan. Börjar tom.
  const [search, setSearch] = useState("");

  // STATE 3: produkterna från API:t. Börjar som en tom lista
  // tills svaret från servern har kommit.
  const [products, setProducts] = useState<Product[]>([]);

  // STATE 4: true medan vi väntar på servern, false när vi är klara.
  const [loading, setLoading] = useState(true);

  // STATE 5: ett felmeddelande, eller null om allt gick bra.
  const [error, setError] = useState<string | null>(null);

  // Hämta produkterna från API:t.
  // [] i slutet betyder: kör bara EN gång, när sidan laddas första gången.
  useEffect(() => {
    // Funktionen i useEffect får inte vara async själv,
    // så vi skapar en async-funktion inuti och anropar den.
    async function fetchProducts() {
      try {
        // await = vänta tills servern har svarat.
        const response = await fetch("http://localhost:3000/products");

        // response.ok är false om servern svarade med fel (till exempel 500).
        if (!response.ok) {
          throw new Error("Servern svarade med fel");
        }

        // Gör om svaret från text till en lista med objekt.
        const data: Product[] = await response.json();

        // Spara listan i state. Då ritas sidan om med produkterna.
        setProducts(data);
      } catch {
        // Något gick fel (servern är avstängd, fel adress och så vidare).
        setError("Kunde inte hämta produkterna. Är servern igång?");
      } finally {
        // finally körs alltid, oavsett om det gick bra eller inte.
        // Nu väntar vi inte längre.
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  // Varje gång cart ändras sparas den i localStorage.
  // [cart] i slutet betyder: kör bara när cart har ändrats.
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);

  // Samma filter som i vanilla: behåll produkter vars namn innehåller sökordet.
  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  // Lägg till en produkt i korgen.
  function addToCart(product: Product) {
    // setCart får en funktion som tar den gamla korgen (previous)
    // och ger tillbaka en NY korg.
    setCart((previous) => {
      const existing = previous.find((item) => item.id === product.id);

      if (existing) {
        // Finns redan: gör en ny lista där just den raden får quantity + 1.
        return previous.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }

      // Finns inte: lägg till produkten med quantity 1 i en NY lista.
      // ...previous = kopiera allt som redan finns.
      return [...previous, { ...product, quantity: 1 }];
    });
  }

  // Ta bort en rad ur korgen. filter behåller alla utom raden med rätt id.
  function removeFromCart(id: number) {
    setCart((previous) => previous.filter((item) => item.id !== id));
  }

  // Räknas ut varje gång sidan ritas. Behöver inte sparas som state.
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <>
      {/* Headern ligger utanför Routes, så den syns på ALLA sidor. */}
      <Header count={count} />

      <main className="container">
        {/* Routes väljer vilken sida som visas, beroende på adressen. */}
        <Routes>
          {/* Adressen "/" = startsidan: sökruta och produkter. */}
          <Route
            path="/"
            element={
              <>
                <SearchBar value={search} onChange={setSearch} />

                {/* Visa text medan vi väntar, eller om något gick fel. */}
                {loading && <p>Laddar produkter...</p>}
                {error && <p>{error}</p>}

                {/* Visa produkterna först när vi är klara och det inte blev fel. */}
                {!loading && !error && (
                  <ProductList products={filteredProducts} onAdd={addToCart} />
                )}
              </>
            }
          />

          {/* Adressen "/cart" = varukorgssidan.
              Cart ligger inte längre på startsidan. */}
          <Route
            path="/cart"
            element={
              <>
                <Cart items={cart} total={total} onRemove={removeFromCart} />
                <Link to="/" className="back-link">
                  ← Fortsätt handla
                </Link>
              </>
            }
          />
        </Routes>
      </main>
    </>
  );
}

export default App;