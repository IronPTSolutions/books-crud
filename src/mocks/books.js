import { http, HttpResponse } from "msw";
import { createAuthHandlers } from "./auth.js";
import { generateBooks } from "./books-data.js";
import { readBookFields } from "./books-validation.js";

function notFound() {
  return HttpResponse.json({ message: "Book not found" }, { status: 404 });
}

function validationError(errors) {
  return HttpResponse.json(
    { message: "Validation failed", errors },
    { status: 400 },
  );
}

export function createBookHandlers(baseUrl) {
  // El login y las rutas de libros deben consultar el mismo mapa de sesiones.
  const { handlers, protect } = createAuthHandlers(baseUrl);
  // El catálogo se crea una vez y las peticiones posteriores comparten el array.
  const books = generateBooks();
  let nextId = books.length + 1;
  const collection = `${baseUrl}/books`;
  const detail = `${collection}/:id`;

  function read({ params }) {
    const book = books.find((item) => item.id === params.id);
    return book ? HttpResponse.json(book) : notFound();
  }

  function create({ request }) {
    return readBookFields(request).then(({ fields, errors }) => {
      if (errors) return validationError(errors);

      const now = new Date().toISOString();
      const book = {
        id: String(nextId++),
        ...fields,
        createdAt: now,
        updatedAt: now,
      };
      books.push(book);
      return HttpResponse.json(book, { status: 201 });
    });
  }

  function update({ params, request }) {
    return readBookFields(request).then(({ fields, errors }) => {
      const book = books.find((item) => item.id === params.id);
      if (!book) return notFound();
      if (errors) return validationError(errors);

      if (Object.keys(fields).some((field) => fields[field] !== book[field])) {
        Object.assign(book, fields, { updatedAt: new Date().toISOString() });
      }
      return HttpResponse.json(book);
    });
  }

  function deleteBook({ params }) {
    const index = books.findIndex((item) => item.id === params.id);
    if (index === -1) return notFound();

    books.splice(index, 1);
    return new HttpResponse(null, { status: 204 });
  }

  // MSW selecciona la operación por método y URL. protect comprueba el token.
  return [
    ...handlers,
    http.get(collection, protect(() => HttpResponse.json(books))),
    http.get(detail, protect(read)),
    http.post(collection, protect(create)),
    http.patch(detail, protect(update)),
    http.delete(detail, protect(deleteBook)),
  ];
}
