import { useLayoutEffect, useState } from "react";
import AuthContext from "../contexts/auth-context.js";
import * as booksService from "../services/books-service.js";

export default function AuthProvider({ children }) {
  // El token vive en el estado de React y se pierde al recargar la pestaña.
  const [accessToken, setAccessToken] = useState(null);
  const [user, setUser] = useState(null);

  // Instala el token antes de que las páginas privadas carguen sus datos.
  useLayoutEffect(() => {
    if (!accessToken) return;

    return booksService.attachSession(accessToken, () => {
      // Un 401 tardío de una sesión anterior no debe cerrar la sesión actual.
      setAccessToken((current) => (current === accessToken ? null : current));
    });
  }, [accessToken]);

  function startSession(data) {
    // Tanto el login como el registro devuelven { accessToken }.
    setAccessToken(data.accessToken);
    setUser(data.user);
  }

  function login(values) {
    return booksService.login(values).then(startSession);
  }

  function register(values) {
    return booksService.register(values).then(startSession);
  }

  function logout() {
    return booksService.logout().then(() => setAccessToken(null));
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: Boolean(accessToken),
        login,
        register,
        logout,
        currentUser: user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
