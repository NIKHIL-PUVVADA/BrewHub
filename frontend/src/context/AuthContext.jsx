
import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("brewhub-user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("brewhub-token") || null;
  });

  // Save login information
  const login = (userData, jwtToken) => {
    localStorage.setItem("brewhub-user", JSON.stringify(userData));
    localStorage.setItem("brewhub-token", jwtToken);

    setUser(userData);
    setToken(jwtToken);
  };

  // Clear login information
  const logout = () => {
    localStorage.removeItem("brewhub-user");
    localStorage.removeItem("brewhub-token");

    setUser(null);
    setToken(null);
  };

  const isAuthenticated = Boolean(token && user);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
