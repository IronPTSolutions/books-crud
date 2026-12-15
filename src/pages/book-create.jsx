import { useNavigate } from "react-router";
import BookForm from "../components/book-form.jsx";
import * as booksService from "../services/books-service.js";

export default function BookCreate() {
  const navigate = useNavigate();

  function createBook(fields) {
    return booksService.create(fields).then((book) => {
      navigate(`/books/${encodeURIComponent(book.id)}`, { replace: true });
    });
  }

  return (
    <section className="card panel mx-auto">
      <h1>Nuevo libro</h1>
      <BookForm onSave={createBook} />
    </section>
  );
}
