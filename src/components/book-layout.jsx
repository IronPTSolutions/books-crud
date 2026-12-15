import { useEffect, useState } from "react";
import { Outlet, useParams } from "react-router";
import * as booksService from "../services/books-service.js";
import ErrorAlert from "./error-alert.jsx";
import Loading from "./loading.jsx";

export default function BookLayout() {
  const { id } = useParams();
  return <BookLoader key={id} id={id} />;
}

function BookLoader({ id }) {
  const [book, setBook] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    booksService.read(encodeURIComponent(id))
      .then((data) => {
        if (active) setBook(data);
      })
      .catch((err) => {
        if (active) setError(err);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (error) return <ErrorAlert error={error} />;
  if (!book) return <Loading />;

  // Detalle, edición y borrado comparten el libro cargado para este ID.
  return <Outlet context={{ book, setBook }} />;
}
