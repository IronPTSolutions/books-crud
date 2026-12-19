import { useContext } from "react";
import { Link } from "react-router";
import AuthForm from "../components/auth-form.jsx";
import AuthContext from "../contexts/auth-context.js";

export default function Login() {
  const { login } = useContext(AuthContext);

  return (
    <section className="card panel auth-panel mx-auto">
      <h1>Iniciar sesión</h1>

      {import.meta.env.DEV && (
        <p className="small">
          Cuenta de prueba · <strong>demo@example.com</strong> con contraseña{" "}
          <strong>123456</strong>
        </p>
      )}

      <AuthForm onSubmit={login} />

      <p data-testid="no-account" className="text-center mt-7 mb-0">
        ¿No tienes cuenta? <Link to="/register">Regístrate</Link>
      </p>
    </section>
  );
}
