import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import * as booksService from "../services/books-service.js";
import BookCard from "../components/book-card.jsx";
import ErrorAlert from "../components/error-alert.jsx";
import Loading from "../components/loading.jsx";

function normalize(text) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

export default function BooksList() {
  const [books, setBooks] = useState(null);
  const [error, setError] = useState(null);
  const [params, setParams] = useSearchParams();
  // Guardar la búsqueda en la URL permite recuperarla al volver con el navegador.
  const search = params.get("q") || "";

  useEffect(() => {
    let active = true;
    booksService
      .list()
      .then((data) => {
        if (active) setBooks(data);
      })
      .catch((err) => {
        if (active) setError(err);
      });
    return () => {
      active = false;
    };
  }, []);

  if (error) return <ErrorAlert error={error} />;
  if (!books) return <Loading />;

  const query = normalize(search.trim());
  const results = books.filter((book) =>
    normalize(book.title + " " + book.author).includes(query),
  );

  function handleSearch(event) {
    const value = event.target.value;
    setParams(value ? { q: value } : {}, { replace: true });
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-5 mb-8">
        <h1 className="d-flex align-items-center gap-5 mb-0">
          Catálogo
          <span className="book-count" aria-live="polite">
            {results.length} {results.length === 1 ? "libro" : "libros"}
          </span>
        </h1>
        <label className="search">
          <span className="visually-hidden">Buscar por título o autor</span>
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <circle cx="10" cy="10" r="7" />
            <path d="m15 15 6 6" />
          </svg>
          <input
            type="search"
            className="form-control"
            value={search}
            onChange={handleSearch}
            placeholder="Buscar por título o autor"
          />
        </label>
      </div>
      {results.length ? (
        <div className="row row-cols-1 sm:row-cols-2 md:row-cols-3 lg:row-cols-4 g-6">
          {results.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      ) : (
        <p role="status">
          {books.length
            ? "No se encontraron libros."
            : "Todavía no hay libros."}
        </p>
      )}
    </>
  );
}
