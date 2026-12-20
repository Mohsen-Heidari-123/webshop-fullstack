// Link kommer från react-router-dom. Det är som en <a>-tagg,
// men sidan laddas inte om när man klickar.
import { Link } from "react-router-dom";
// Hämtar inloggningen (vem som är inloggad, om hen är admin, och logout-funktionen).
import { useAuth } from "../context/AuthContext";

// Props = värden som en komponent får utifrån, från sin förälder (App).
// Header får ETT värde: count, som är ett tal (antal saker i korgen).
type HeaderProps = {
  count: number;
};

// En komponent är en funktion som ger tillbaka JSX (HTML-liknande kod).
// Namnet MÅSTE börja med stor bokstav.
// { count } plockar ut count ur props.
function Header({ count }: HeaderProps) {
  // user är null om ingen är inloggad.
  // isAdmin är true om den inloggade har rollen admin.
  const { user, isAdmin, logout } = useAuth();

  return (
    <header className="header">
      {/* Klick på loggan går till startsidan "/" */}
      <Link to="/" className="logo-link">
        <h1>GameZone</h1>
      </Link>

      <nav className="header-nav">
        {/* Länken till adminsidan visas bara för admin. */}
        {isAdmin && (
          <Link to="/admin" className="login-link">
            Admin
          </Link>
        )}

        {/* Är användaren inloggad visas Mina ordrar, e-post och Logga ut, annars Logga in. */}
        {user ? (
          <>
            {/* NYTT: länk till orderhistoriken. */}
            <Link to="/orders" className="login-link">
              Mina ordrar
            </Link>
            <span className="user-email">{user.email}</span>
            <button className="logout-button" onClick={logout}>
              Logga ut
            </button>
          </>
        ) : (
          <Link to="/login" className="login-link">
            Logga in
          </Link>
        )}

        {/* Klick på knappen går till varukorgssidan "/cart".
            { } betyder "här kommer JavaScript". React byter ut {count} mot siffran. */}
        <Link to="/cart" className="cart-button">
          Varukorg ({count})
        </Link>
      </nav>
    </header>
  );
}

// export default = andra filer kan importera den här komponenten.
export default Header;