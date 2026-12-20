import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import type { CartItem } from "../types";

// Adressen till API:t på ett ställe.
const API_URL = "http://localhost:3000";

// Kassan får: korgens rader, totalsumman och en funktion som tömmer korgen.
type CheckoutPageProps = {
  items: CartItem[];
  total: number;
  onOrderPlaced: () => void;
};

function CheckoutPage({ items, total, onOrderPlaced }: CheckoutPageProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // Ett state per fält i formuläret.
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [zip, setZip] = useState("");
  const [city, setCity] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Körs när formuläret skickas.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Extra säkerhet: utan inloggning finns ingen token att skicka.
    if (!user) {
      return;
    }

    setError(null);
    setLoading(true);

    try {
      const response = await fetch(API_URL + "/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          // Token skickas i headern så att servern vet vem som beställer.
          Authorization: "Bearer " + user.token
        },
        body: JSON.stringify({
          name,
          address,
          zip,
          city,
          // Vi skickar BARA id och antal. Priset räknar servern ut själv från databasen.
          items: items.map((item) => ({
            productId: item.id,
            quantity: item.quantity
          }))
        })
      });

      const data = await response.json();

      // 401 = token är ogiltig eller har gått ut. Logga ut, så att man loggar in på nytt.
      if (response.status === 401) {
        logout();
        return;
      }

      // Annat fel från servern: visa dess meddelande.
      if (!response.ok) {
        setError(data.message);
        return;
      }

      // Det gick bra: töm korgen och gå till tack-sidan.
      // state skickar med totalsumman till nästa sida.
      onOrderPlaced();
      navigate("/thanks/" + data.id, { state: { total: data.total } });
    } catch {
      setError("Något gick fel. Är servern igång?");
    } finally {
      setLoading(false);
    }
  }

  // VAKT 1: inte inloggad. return avslutar funktionen här.
  if (!user) {
    return (
      <section className="cart-empty">
        <h1>Kassa</h1>
        <p>Du måste logga in för att slutföra köpet.</p>
        <Link to="/login" className="checkout-button">
          Logga in
        </Link>
      </section>
    );
  }

  // VAKT 2: tom varukorg.
  if (items.length === 0) {
    return (
      <section className="cart-empty">
        <h1>Kassa</h1>
        <p>Varukorgen är tom.</p>
        <Link to="/" className="checkout-button">
          Till butiken
        </Link>
      </section>
    );
  }

  return (
    <section>
      <div className="cart-heading">
        <h1>Kassa</h1>
        <span>Inloggad som {user.email}</span>
      </div>

      <div className="cart-layout">
        {/* Vänster: leveransformuläret */}
        <form className="checkout-form" onSubmit={handleSubmit}>
          <h2>Leverans</h2>

          <div className="form-grid">
            <div className="field field-wide">
              <label htmlFor="name">Namn</label>
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="field field-wide">
              <label htmlFor="address">Adress</label>
              <input
                id="address"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="zip">Postnummer</label>
              <input
                id="zip"
                type="text"
                value={zip}
                onChange={(e) => setZip(e.target.value)}
                required
              />
            </div>

            <div className="field">
              <label htmlFor="city">Ort</label>
              <input
                id="city"
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
              />
            </div>
          </div>

          <h2>Betalning</h2>
          <p className="demo-note">Demo-butik: ingen riktig betalning sker.</p>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="checkout-button auth-submit" disabled={loading}>
            {loading ? "Skickar..." : "Slutför köp"}
          </button>
        </form>

        {/* Höger: sammanfattning av ordern */}
        <aside className="cart-summary">
          <h2>Din order</h2>

          {items.map((item) => (
            <div className="summary-row" key={item.id}>
              <span>
                {item.name} × {item.quantity}
              </span>
              <span>{item.price * item.quantity} kr</span>
            </div>
          ))}

          <div className="summary-divider"></div>

          <div className="summary-row">
            <span>Frakt</span>
            <span className="free-shipping">Fri frakt</span>
          </div>

          <div className="summary-total">
            <span>Totalt</span>
            <span className="summary-total-price">{total} kr</span>
          </div>

          <Link to="/cart" className="back-link">
            ← Tillbaka till varukorgen
          </Link>
        </aside>
      </div>
    </section>
  );
}

export default CheckoutPage;