import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Adressen till API:t på ett ställe.
const API_URL = "http://localhost:3000";

// Så här ser en order ut när API:t skickar den.
type Order = {
  id: number;
  total: number;
  created_at: string;
};

function OrdersPage() {
  const { user } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Vi plockar ut token så att useEffect kan titta på den.
  // user?.token = "token om user finns, annars undefined".
  const token = user?.token;

  // Hämta användarens ordrar när sidan visas (och om token ändras).
  useEffect(() => {
    // Ingen token = ingen är inloggad. Då visas "logga in"-vyn längre ner.
    if (!token) {
      return;
    }

    async function fetchOrders() {
      try {
        const response = await fetch(API_URL + "/orders/my", {
          // Token visar för servern vem vi är.
          headers: { Authorization: "Bearer " + token }
        });

        // 401 = token ogiltig eller utgången (de gäller 1 timme).
        if (response.status === 401) {
          setError("Din inloggning har gått ut. Logga ut och logga in igen.");
          return;
        }

        if (!response.ok) {
          setError("Kunde inte hämta dina beställningar.");
          return;
        }

        const data: Order[] = await response.json();
        setOrders(data);
      } catch {
        setError("Kunde inte nå servern. Är den igång?");
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, [token]);

  // VAKT: inte inloggad.
  if (!user) {
    return (
      <section className="cart-empty">
        <h1>Mina ordrar</h1>
        <p>Du måste logga in för att se dina beställningar.</p>
        <Link to="/login" className="checkout-button">
          Logga in
        </Link>
      </section>
    );
  }

  return (
    <section className="admin-page">
      <div className="cart-heading">
        <h1>Mina ordrar</h1>
        <span>{user.email}</span>
      </div>

      {loading && <p>Laddar beställningar...</p>}
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      {/* Inga ordrar än. */}
      {!loading && !error && orders.length === 0 && (
        <div className="cart-empty">
          <p>Du har inga beställningar än.</p>
          <Link to="/" className="checkout-button">
            Till butiken
          </Link>
        </div>
      )}

      {/* Tabell med ordrarna. Vi återanvänder tabellens utseende från adminsidan. */}
      {orders.length > 0 && (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Ordernummer</th>
                <th>Datum</th>
                <th>Totalt</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  {/* new Date(...) gör om texten från databasen till ett datum.
                      toLocaleString("sv-SE") skriver det på svenska. */}
                  <td>{new Date(order.created_at).toLocaleString("sv-SE")}</td>
                  <td>{order.total} kr</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default OrdersPage;