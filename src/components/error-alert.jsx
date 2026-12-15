import { Link } from "react-router";

export default function ErrorAlert({ error }) {
  if (!error) return null;

  const response = error.response;
  let message = "No se pudo conectar con la API. Comprueba la conexión e inténtalo de nuevo.";
  if (response?.status === 404) message = "El libro que buscas ya no está disponible.";
  else if (response?.status === 400) message = "Revisa los datos del formulario.";
  else if (response) message = "No se pudo completar la operación. Inténtalo de nuevo.";

  return (
    <div className="alert theme-danger" role="alert">
      {message} {response?.status === 404 && <Link to="/books">Volver al catálogo</Link>}
    </div>
  );
}
