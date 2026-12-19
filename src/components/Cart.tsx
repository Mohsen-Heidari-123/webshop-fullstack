import { Link } from "react-router-dom";
import type { CartItem } from "../types";

// Korgen får: raderna, totalsumman och två funktioner.
// onRemove = ta bort en hel rad.
// onChangeQuantity = ändra antalet på en rad (+1 eller -1).
type CartProps = {
  items: CartItem[];
  total: number;
  onRemove: (id: number) => void;
  onChangeQuantity: (id: number, change: number) => void;
};

function Cart({ items, total, onRemove, onChangeQuantity }: CartProps) {
  // Räknar ut hur många varor som finns totalt (alla antal ihop).
  const count = items.reduce((sum, item) => sum + item.quantity, 0);

  // Tom korg: visa ett meddelande och en länk tillbaka. return avslutar funktionen här.
  if (items.length === 0) {
    return (
      <section className="cart-empty">
        <h1>Din varukorg</h1>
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
        <h1>Din varukorg</h1>
        <span>{count} varor</span>
      </div>

      <div className="cart-layout">
        {/* Vänster: listan med produkter */}
        <div className="cart-list-wrapper">
          <div className="cart-list">
            {/* En rad per produkt. key hjälper React hålla reda på raderna. */}
            {items.map((item) => (
              <div className="cart-row" key={item.id}>
                <img className="cart-image" src={item.image} alt={item.name} />

                <div className="cart-info">
                  <h2>{item.name}</h2>
                  <p className="cart-unit">{item.price} kr / st</p>
                  <button className="remove-link" onClick={() => onRemove(item.id)}>
                    Ta bort
                  </button>
                </div>

                {/* Minus, antal, plus. -1 och 1 skickas till onChangeQuantity. */}
                <div className="quantity" role="group" aria-label={"Antal " + item.name}>
                  <button
                    aria-label="Minska antal"
                    onClick={() => onChangeQuantity(item.id, -1)}
                  >
                    −
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    aria-label="Öka antal"
                    onClick={() => onChangeQuantity(item.id, 1)}
                  >
                    +
                  </button>
                </div>

                <p className="cart-line-total">{item.price * item.quantity} kr</p>
              </div>
            ))}
          </div>

          <Link to="/" className="back-link">
            ← Fortsätt handla
          </Link>
        </div>

        {/* Höger: sammanfattningen */}
        <aside className="cart-summary">
          <h2>Sammanfattning</h2>

          <div className="summary-row">
            <span>Delsumma</span>
            <span>{total} kr</span>
          </div>
          <div className="summary-row">
            <span>Frakt</span>
            <span className="free-shipping">Fri frakt</span>
          </div>

          <div className="summary-divider"></div>

          <div className="summary-total">
            <span>Totalt</span>
            <span className="summary-total-price">{total} kr</span>
          </div>

          <Link to="/checkout" className="checkout-button">
            Gå till kassan
          </Link>
          <p className="demo-note">Demo-butik: ingen riktig betalning</p>
        </aside>
      </div>
    </section>
  );
}

export default Cart;