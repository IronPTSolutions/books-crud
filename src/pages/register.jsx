import { useContext } from "react";
import { Link } from "react-router";
import AuthForm from "../components/auth-form.jsx";
import AuthContext from "../contexts/auth-context.js";

export default function Register() {
  const { register } = useContext(AuthContext);

  return (
    <section className="card panel auth-panel mx-auto">
      <h1>Crear cuenta</h1>
      <AuthForm register onSubmit={register} />
      <p className="text-center mt-7 mb-0">
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </section>
  );
}
