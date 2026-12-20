import { useState } from "react";
import type { FormEvent } from "react";
// useNavigate = skickar användaren till en annan sida med kod.
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Adressen till API:t på ett ställe, så att den är lätt att byta senare.
const API_URL = "http://localhost:3000";

function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  // Vilken flik som är vald: "login" eller "register".
  const [mode, setMode] = useState<"login" | "register">("login");

  // Ett state per fält. Inputfälten styrs av dessa (controlled inputs).
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [password2, setPassword2] = useState("");

  // Felmeddelande att visa, eller null. loading = true medan vi väntar på servern.
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Byt flik och ta bort gammalt felmeddelande.
  function changeMode(newMode: "login" | "register") {
    setMode(newMode);
    setError(null);
  }

  // Skickar e-post och lösenord till API:t. path är "/auth/login" eller "/auth/register".
  // Returnerar svaret, eller kastar ett fel med ett felmeddelande.
  async function sendAuth(path: string) {
    let response: Response;

    try {
      response = await fetch(API_URL + path, {
        method: "POST",
        // Säger till servern att vi skickar JSON.
        headers: { "Content-Type": "application/json" },
        // JSON.stringify gör om objektet till text som kan skickas.
        body: JSON.stringify({ email, password })
      });
    } catch {
      // fetch kastar bara fel om servern inte går att nå alls.
      throw new Error("Kunde inte nå servern. Är den igång?");
    }

    const data = await response.json();

    // Servern svarade med fel (till exempel 401). Använd dess meddelande.
    if (!response.ok) {
      throw new Error(data.message);
    }

    return data;
  }

  // Körs när formuläret skickas (klick på knappen eller Enter).
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    // Utan detta laddar webbläsaren om hela sidan när formuläret skickas.
    event.preventDefault();
    setError(null);

    if (mode === "register" && password !== password2) {
      setError("Lösenorden är inte lika");
      return;
    }

    setLoading(true);

    try {
      // Registrerar först om man valt "Skapa konto".
      if (mode === "register") {
        await sendAuth("/auth/register");
      }

      // Logga in (även direkt efter registrering).
      const data = await sendAuth("/auth/login");

      // Spara token och e-post, och gå till startsidan.
      login({ email: data.email, token: data.token, role: data.role });
      navigate("/");
    } catch (err) {
      // err är det Error vi kastade ovan. Visa dess text.
      setError(err instanceof Error ? err.message : "Något gick fel");
    } finally {
      setLoading(false);
    }
  }

  // Texten på knappen beror på flik och om vi väntar.
  let buttonText = mode === "login" ? "Logga in" : "Skapa konto";
  if (loading) {
    buttonText = "Vänta...";
  }

  return (
    <section className="auth-card">
      {/* Flikarna. Klassen "active" gör den valda fliken orange. */}
      <div className="auth-tabs" role="group" aria-label="Välj logga in eller skapa konto">
        <button
          type="button"
          className={mode === "login" ? "auth-tab active" : "auth-tab"}
          onClick={() => changeMode("login")}
        >
          Logga in
        </button>
        <button
          type="button"
          className={mode === "register" ? "auth-tab active" : "auth-tab"}
          onClick={() => changeMode("register")}
        >
          Skapa konto
        </button>
      </div>

      <h1>{mode === "login" ? "Välkommen tillbaka" : "Skapa konto"}</h1>

      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="email">E-post</label>
          {/* value + onChange = React styr fältet. Varje tecken sparas i state. */}
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="namn@exempel.se"
            required
          />
        </div>

        <div className="field">
          <label htmlFor="password">Lösenord</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {mode === "register" && <span className="field-hint">Minst 6 tecken</span>}
        </div>

        {/* Upprepa lösenord visas bara när man skapar konto. */}
        {mode === "register" && (
          <div className="field">
            <label htmlFor="password2">Upprepa lösenord</label>
            <input
              id="password2"
              type="password"
              value={password2}
              onChange={(e) => setPassword2(e.target.value)}
              required
            />
          </div>
        )}

        {/* role="alert" gör att skärmläsare läser upp felet direkt. */}
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="checkout-button auth-submit" disabled={loading}>
          {buttonText}
        </button>
      </form>
    </section>
  );
}

export default LoginPage;