import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(
    !!localStorage.getItem("authUser"),
  );

  const [authUser, setAuthUser] = useState(localStorage.getItem("authUser"));

  const login = (email) => {
    localStorage.setItem("authUser", email);
    setAuthUser(email);
    setIsAuthenticated(true);
  };

  const logout = () => {
    localStorage.removeItem("authUser");
    setAuthUser(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, authUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
