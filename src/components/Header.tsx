// Link kommer från react-router-dom. Det är som en <a>-tagg,
// men sidan laddas inte om när man klickar.
import { Link } from "react-router-dom";

// Props = värden som en komponent får utifrån, från sin förälder (App).
// Header får ETT värde: count, som är ett tal (antal saker i korgen).
type HeaderProps = {
  count: number;
};

// En komponent är en funktion som ger tillbaka JSX (HTML-liknande kod).
// Namnet MÅSTE börja med stor bokstav.
// { count } plockar ut count ur props.
function Header({ count }: HeaderProps) {
  return (
    <header className="header">
      {/* NYTT: klick på loggan går till startsidan "/" */}
      <Link to="/" className="logo-link">
        <h1>GameZone</h1>
      </Link>

      {/* NYTT: klick på knappen går till varukorgssidan "/cart".
          { } betyder "här kommer JavaScript". React byter ut {count} mot siffran. */}
      <Link to="/cart" className="cart-button">
        Varukorg ({count})
      </Link>
    </header>
  );
}

// export default = andra filer kan importera den här komponenten.
export default Header;