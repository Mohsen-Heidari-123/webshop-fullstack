import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { Product } from "../types";

// Adressen till API:t på ett ställe.
const API_URL = "http://localhost:3000";

// Adminsidan får produktlistan och funktionen som ändrar den från App.
// Då uppdateras startsidan direkt när admin ändrar något.
type AdminPageProps = {
  products: Product[];
  setProducts: (products: Product[]) => void;
};

function AdminPage({ products, setProducts }: AdminPageProps) {
  const { user, isAdmin, logout } = useAuth();

  // Vilken produkt som ändras just nu. null = vi lägger till en ny.
  const [editingId, setEditingId] = useState<number | null>(null);

  // Formulärfälten. Priset är text i fältet och görs om till siffra när vi skickar.
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [image, setImage] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Hämtar produktlistan på nytt från API:t och sparar den i App.
  async function reloadProducts() {
    const response = await fetch(API_URL + "/products");
    const data: Product[] = await response.json();
    setProducts(data);
  }

  // Töm formuläret och gå tillbaka till "lägg till ny".
  function resetForm() {
    setEditingId(null);
    setName("");
    setPrice("");
    setImage("");
    setError(null);
  }

  // Fyll formuläret med en befintlig produkt, så att den kan ändras.
  function startEdit(product: Product) {
    setEditingId(product.id);
    setName(product.name);
    setPrice(String(product.price));
    setImage(product.image);
    setError(null);
  }

  // Skickar en förfrågan till API:t med admin-token.
  // Kastar ett fel med ett läsbart meddelande om något går fel.
  async function sendRequest(path: string, method: string, body?: object) {
    const response = await fetch(API_URL + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        // Token visar för servern att vi är inloggade (och admin).
        Authorization: "Bearer " + user?.token
      },
      body: body ? JSON.stringify(body) : undefined
    });

    // 401 = token ogiltig eller utgången: logga ut.
    if (response.status === 401) {
      logout();
      throw new Error("Du har blivit utloggad. Logga in igen.");
    }

    if (!response.ok) {
      let message = "Något gick fel";

      try {
        const data = await response.json();
        if (data.message) {
          message = data.message;
        }
      } catch {
        // Svaret var inte JSON. Vi behåller standardmeddelandet.
      }

      throw new Error(message);
    }
  }

  // Körs när formuläret skickas: lägg till ny, eller spara ändring.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const priceNumber = Number(price);

    // Enkel kontroll innan vi pratar med servern.
    if (!name.trim() || !image.trim() || !Number.isInteger(priceNumber) || priceNumber <= 0) {
      setError("Fyll i namn, bild och ett pris (heltal större än 0)");
      return;
    }

    setLoading(true);

    try {
      const body = { name: name.trim(), price: priceNumber, image: image.trim() };

      if (editingId === null) {
        // Ny produkt: POST.
        await sendRequest("/products", "POST", body);
      } else {
        // Ändra befintlig: PUT med id i adressen.
        await sendRequest("/products/" + editingId, "PUT", body);
      }

      await reloadProducts();
      resetForm();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Något gick fel");
    } finally {
      setLoading(false);
    }
  }

  // Ta bort en produkt efter att admin har bekräftat.
  async function handleDelete(product: Product) {
    if (!window.confirm(`Ta bort ${product.name}?`)) {
      return;
    }

    setError(null);

    try {
      await sendRequest("/products/" + product.id, "DELETE");
      await reloadProducts();

      // Om vi höll på att ändra just den produkten: töm formuläret.
      if (editingId === product.id) {
        resetForm();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Något gick fel");
    }
  }

  // VAKT: bara admin får se sidan. (API:t skyddar dessutom själva ändringarna.)
  if (!isAdmin) {
    return (
      <section className="cart-empty">
        <h1>Admin</h1>
        <p>Endast admin har tillåtelse att se den här sidan.</p>
        <Link to="/" className="checkout-button">
          Till butiken
        </Link>
      </section>
    );
  }

  return (
    <section className="admin-page">
      <div className="cart-heading">
        <h1>Admin: produkter</h1>
        <span>{products.length} produkter</span>
      </div>

      {/* Formuläret används både för att lägga till och för att ändra. */}
      <form className="admin-form" onSubmit={handleSubmit}>
        <h2>{editingId === null ? "Lägg till produkt" : "Ändra produkt #" + editingId}</h2>

        <div className="form-grid">
          <div className="field field-wide">
            <label htmlFor="product-name">Namn</label>
            <input
              id="product-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="product-price">Pris (kr)</label>
            <input
              id="product-price"
              type="number"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="product-image">Bild</label>
            <input
              id="product-image"
              type="text"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="/images/namn.jpg"
              required
            />
          </div>
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="admin-form-buttons">
          <button type="submit" className="checkout-button" disabled={loading}>
            {loading ? "Sparar..." : editingId === null ? "Lägg till" : "Spara ändring"}
          </button>

          {/* Avbryt visas bara när man ändrar en produkt. */}
          {editingId !== null && (
            <button type="button" className="admin-button" onClick={resetForm}>
              Avbryt
            </button>
          )}
        </div>
      </form>

      {/* Tabell med alla produkter. */}
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Namn</th>
              <th>Pris</th>
              <th>Bild</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id}>
                <td>{product.id}</td>
                <td>{product.name}</td>
                <td>{product.price} kr</td>
                <td>{product.image}</td>
                <td className="admin-actions">
                  <button
                    type="button"
                    className="admin-button"
                    onClick={() => startEdit(product)}
                  >
                    Ändra
                  </button>
                  <button
                    type="button"
                    className="admin-button danger"
                    onClick={() => handleDelete(product)}
                  >
                    Ta bort
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default AdminPage;