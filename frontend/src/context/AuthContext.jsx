import { useState } from "react";
import { AuthContext } from "./authContextObject";

// Restaura la sesión desde localStorage (token + datos guardados en el login)
function readStoredUser() {
  try {
    const token = localStorage.getItem("token");
    const stored = localStorage.getItem("user");
    return token && stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const login = (token, userData) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading: false, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
