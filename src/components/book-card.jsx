import { Link } from "react-router";
import BookCover from "./book-cover.jsx";

export default function BookCard({ book }) {
  return (
    <article className="card book-card">
      <Link to={`/books/${encodeURIComponent(book.id)}`} className="d-flex flex-column h-100">
        <BookCover book={book} />
        <div className="p-5">
          <div className="metadata d-flex align-items-center gap-3 mb-3">
            <span>{book.genre}</span> · {book.publishedYear}
          </div>
          <h2 className="mb-2">{book.title}</h2>
          <p className="mb-0">{book.author}</p>
        </div>
      </Link>
    </article>
  );
}
