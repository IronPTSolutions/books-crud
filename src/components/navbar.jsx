import { useState } from "react";
import { Link, NavLink } from "react-router";
import useAuthContext from "../hooks/use-auth-context";

export default function Navbar() {
  const { isAuthenticated, logout, currentUser } = useAuthContext();
  const [leaving, setLeaving] = useState(false);
  const [error, setError] = useState(false);

  function handleLogout() {
    setLeaving(true);
    setError(false);
    logout()
      .then(() => setLeaving(false))
      .catch((err) => {
        setError(err.response?.status !== 401);
        setLeaving(false);
      });
  }

  return (
    <nav className="navbar" aria-label="Principal">
      <div className="container gap-4">
        <Link to="/books" className="brand d-flex align-items-center gap-4">
          <img src="/favicon.svg" width="38" height="38" alt="" />
          Biblioteca
        </Link>
        {isAuthenticated ? (
          <>
            <Link to="/books/new" className="btn-solid theme-primary">
              <svg
                width="18"
                height="18"
                viewBox="0 0 18 18"
                aria-hidden="true"
              >
                <path
                  d="M9 2v14M2 9h14"
                  stroke="currentColor"
                  strokeWidth="1.8"
                />
              </svg>
              Nuevo libro
            </Link>
            <button
              type="button"
              className="btn"
              disabled={leaving}
              onClick={handleLogout}
            >
              {leaving ? "Cerrando sesión…" : "Cerrar sesión"}
            </button>
            {error && (
              <div role="alert" className="alert theme-danger w-100">
                No se pudo cerrar la sesión. Inténtalo de nuevo.
              </div>
            )}
            <small>{currentUser.name}</small>
          </>
        ) : (
          <div className="account-links d-flex gap-6">
            <NavLink to="/login">Iniciar sesión</NavLink>
            <NavLink to="/register">Registrarse</NavLink>
          </div>
        )}
      </div>
    </nav>
  );
}
