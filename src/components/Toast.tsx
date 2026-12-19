import { Link } from "react-router-dom";

// Toast får två props:
// productName = namnet på produkten som lades till
// onClose = en funktion som stänger rutan
type ToastProps = {
  productName: string;
  onClose: () => void;
};

function Toast({ productName, onClose }: ToastProps) {
  return (
    // role="status" gör att skärmläsare läser upp meddelandet.
    <div className="toast" role="status">
      <p className="toast-title">{productName} lades i varukorgen</p>

      <div className="toast-actions">
        {/* Stänger bara rutan, användaren blir kvar där den är. */}
        <button className="toast-continue" onClick={onClose}>
          Fortsätt handla
        </button>

        {/* Går till varukorgen och stänger rutan samtidigt. */}
        <Link to="/cart" className="toast-view" onClick={onClose}>
          Visa varukorgen
        </Link>
      </div>
    </div>
  );
}

export default Toast;