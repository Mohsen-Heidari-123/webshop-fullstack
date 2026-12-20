import { Link, useParams, useLocation } from "react-router-dom";

function ThanksPage() {
  // useParams läser :orderId ur adressen, till exempel /thanks/12.
  const { orderId } = useParams();

  // useLocation ger tillgång till state som skickades med navigate() i kassan.
  const location = useLocation();
  const state = location.state as { total?: number } | null;
  const total = state?.total;

  return (
    <section className="thanks-card">
      <div className="thanks-icon">
        <svg
          width="34"
          height="34"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      </div>

      <h1>Tack för din beställning!</h1>
      <p>
        Ordernummer <strong>#{orderId}</strong>
      </p>

      {/* Totalsumman visas bara om den skickades med (inte efter t.ex. ny länk). */}
      {total !== undefined && (
        <div className="thanks-total">
          <span>Totalt</span>
          <span className="summary-total-price">{total} kr</span>
        </div>
      )}

      <Link to="/" className="checkout-button thanks-button">
        Tillbaka till butiken
      </Link>
    </section>
  );
}

export default ThanksPage;