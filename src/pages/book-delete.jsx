import { useState } from "react";
import { Link, useNavigate, useOutletContext } from "react-router";
import * as booksService from "../services/books-service.js";
import ErrorAlert from "../components/error-alert.jsx";

export default function BookDelete() {
  const { book } = useOutletContext();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  function handleDelete() {
    setDeleting(true);
    setError(null);
    booksService.delete(encodeURIComponent(book.id))
      .then(() => navigate("/books", { replace: true }))
      .catch((err) => {
        setError(err);
        setDeleting(false);
      });
  }

  return (
    <section className="card panel mx-auto">
      <h1>Eliminar libro</h1>
      <p>¿Quieres eliminar <strong>«{book.title}»</strong> de {book.author} del catálogo?</p>
      <p>Esta acción no se puede deshacer.</p>
      <ErrorAlert error={error} />
      <div className="d-flex flex-wrap gap-4 mt-5">
        <button type="button" className="btn-solid theme-danger" onClick={handleDelete} disabled={deleting}>
          {deleting ? "Eliminando…" : "Confirmar eliminación"}
        </button>
        {!deleting && <Link className="btn" to="..">Cancelar</Link>}
      </div>
    </section>
  );
}
