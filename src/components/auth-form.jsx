import { useState } from "react";

export default function AuthForm({ register = false, onSubmit }) {
  const [values, setValues] = useState(
    register ? { name: "", email: "", password: "" } : { email: "", password: "" },
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setValues({ ...values, [name]: value });
    setError("");
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError("");
    // Cada página pasa su función del contexto al mismo formulario controlado.
    onSubmit(values).catch((err) => {
      setSubmitting(false);
      if (!err.response) {
        setError("No se pudo conectar con la API. Inténtalo de nuevo.");
      } else {
        setError(err.response.data?.message || "No se pudo completar la solicitud.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} aria-busy={submitting}>
      <fieldset className="d-grid gap-5" disabled={submitting}>
        {register && (
          <div>
            <label className="form-label" htmlFor="name">Nombre</label>
            <input className="form-control" id="name" name="name" autoComplete="name"
              value={values.name} onChange={handleChange} required />
          </div>
        )}
        <div>
          <label className="form-label" htmlFor="email">Correo electrónico</label>
          <input className="form-control" id="email" name="email" type="email" autoComplete="email"
            value={values.email} onChange={handleChange} required />
        </div>
        <div>
          <label className="form-label" htmlFor="password">Contraseña</label>
          <input className="form-control" id="password" name="password" type="password"
            autoComplete={register ? "new-password" : "current-password"}
            value={values.password} onChange={handleChange} required />
        </div>
        {error && <div className="alert theme-danger" role="alert">{error}</div>}
        <button type="submit" className="btn-solid theme-primary mt-3" disabled={submitting}>
          {submitting ? "Enviando…" : register ? "Crear cuenta" : "Iniciar sesión"}
        </button>
      </fieldset>
    </form>
  );
}
