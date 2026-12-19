import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

// En användare är inloggad om vi har en e-post och en token.
type User = {
  email: string;
  token: string;
};

// Det alla komponenter kan få från "inloggningslådan":
// user = vem som är inloggad (eller null), login och logout = funktioner.
type AuthContextType = {
  user: User | null;
  login: (user: User) => void;
  logout: () => void;
};

// Context = en gemensam låda som alla komponenter kan nå utan props.
// null = ingen provider finns (hanteras i useAuth längst ner).
const AuthContext = createContext<AuthContextType | null>(null);

// Läser en sparad användare från localStorage, så att man är kvar inloggad efter F5.
function loadUser(): User | null {
  const saved = localStorage.getItem("user");
  return saved ? JSON.parse(saved) : null;
}

// Provider = komponenten som "fyller lådan". Allt inuti den (children) kan använda den.
export function AuthProvider({ children }: { children: ReactNode }) {
  // loadUser skrivs UTAN () så att den bara körs en gång, vid start.
  const [user, setUser] = useState<User | null>(loadUser);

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
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Egen "hook": en kort väg att öppna lådan i andra komponenter.
// Användning: const { user, logout } = useAuth();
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