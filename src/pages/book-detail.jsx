import { Link, useOutletContext } from "react-router";
import BookCover from "../components/book-cover.jsx";

export default function BookDetail() {
  const { book } = useOutletContext();

  return (
    <>
      <Link className="back" to="/books">← Volver al catálogo</Link>
      <article className="row g-9 detail align-items-start">
        <div className="md:col-4">
          <BookCover book={book} />
        </div>
        <div className="md:col-8">
          <p className="metadata mb-3">{book.genre}</p>
          <h1>{book.title}</h1>
          <p className="author">{book.author}</p>
          <dl className="d-flex flex-wrap gap-8 my-7">
            <div><dt>Publicación</dt><dd>{book.publishedYear}</dd></div>
            <div><dt>Páginas</dt><dd>{book.pages}</dd></div>
            <div><dt>ISBN</dt><dd>{book.isbn || "Sin ISBN"}</dd></div>
          </dl>
          <h2>Sinopsis</h2>
          <p className="synopsis">{book.description}</p>
          <div className="d-flex flex-wrap gap-4 mt-8">
            <Link to="edit" className="btn-solid theme-primary">Editar libro</Link>
            <Link to="delete" className="btn-outline theme-danger">Eliminar libro</Link>
          </div>
        </div>
      </article>
    </>
  );
}
