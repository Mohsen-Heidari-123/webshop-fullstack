import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

// En användare är inloggad om vi har en e-post, en token och en roll.
type User = {
  email: string;
  token: string;
  // NYTT: "admin" eller "customer". Kommer från API:t när man loggar in.
  role: string;
};

// Det alla komponenter kan få från "inloggningslådan":
// user = vem som är inloggad (eller null), login och logout = funktioner.
type AuthContextType = {
  user: User | null;
  // NYTT: true om användaren är admin, annars false. Lätt att använda i andra komponenter.
  isAdmin: boolean;
  login: (user: User) => void;
  logout: () => void;
};

// Context = en gemensam låda som alla komponenter kan nå utan props.
// null = ingen provider finns (hanteras i useAuth längst ner).
const AuthContext = createContext<AuthContextType | null>(null);

// Läser en sparad användare från localStorage, så att man är kvar inloggad efter F5.
function loadUser(): User | null {
  const saved = localStorage.getItem("user");

  // Ingenting sparat: ingen är inloggad.
  if (!saved) {
    return null;
  }

  const parsed = JSON.parse(saved);

  // NYTT: äldre sparade användare saknar role. Då får man logga in på nytt.
  if (!parsed.role) {
    return null;
  }

  return parsed;
}

// Provider = komponenten som "fyller lådan". Allt inuti den (children) kan använda den.
export function AuthProvider({ children }: { children: ReactNode }) {
  // loadUser skrivs UTAN () så att den bara körs en gång, vid start.
  const [user, setUser] = useState<User | null>(loadUser);

  // NYTT: räknas ut varje gång. user?.role = "role om user finns, annars undefined".
  const isAdmin = user?.role === "admin";

  // Spara användaren både i state (så sidan ritas om) och i localStorage.
  function login(newUser: User) {
    setUser(newUser);
    localStorage.setItem("user", JSON.stringify(newUser));
  }

  // Töm båda.
  function logout() {
    setUser(null);
    localStorage.removeItem("user");
  }

  return (
    <AuthContext.Provider value={{ user, isAdmin, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Egen "hook": en kort väg att öppna lådan i andra komponenter.
// Användning: const { user, isAdmin, logout } = useAuth();
// Raden under stänger av en varning från ESLint (filen exporterar både komponent och hook).
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);

  // Om någon använder useAuth utanför AuthProvider säger vi det tydligt.
  if (context === null) {
    throw new Error("useAuth måste användas inuti AuthProvider");
  }

  return context;
}