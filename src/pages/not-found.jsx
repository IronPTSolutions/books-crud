import { Link } from "react-router";

export default function NotFound() {
  return (
    <div className="text-center">
      <h1>Página no encontrada</h1>
      <Link to="/books">Volver al catálogo</Link>
    </div>
  );
}
