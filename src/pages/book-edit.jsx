import { useNavigate, useOutletContext } from "react-router";
import BookForm from "../components/book-form.jsx";
import * as booksService from "../services/books-service.js";

export default function BookEdit() {
  const { book, setBook } = useOutletContext();
  const navigate = useNavigate();

  function updateBook(changes) {
    return booksService.update(encodeURIComponent(book.id), changes).then((updated) => {
      setBook(updated);
      navigate("..", { replace: true });
    });
  }

  return (
    <section className="card panel mx-auto">
      <h1>Editar libro</h1>
      <BookForm book={book} onSave={updateBook} />
    </section>
  );
}
