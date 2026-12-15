import test from "node:test";
import assert from "node:assert/strict";
import { initialValues, prepareBook } from "../src/utils/book-form.js";

const editable = {
  title: "El valle",
  author: "Mar Salas",
  description: "Un viaje por el valle.",
  genre: "Aventuras",
  publishedYear: 2000,
  pages: 152,
  isbn: "0-306-40615-2",
};

const book = {
  ...editable,
  id: "1",
  createdAt: "2026-01-01T00:00:00.000Z",
};

test("el alta omite los opcionales vacíos, convierte los números y conserva el ISBN", () => {
  const values = initialValues(book);
  assert.equal(values.pages, "152");
  assert.equal(values.coverUrl, "");
  const { data, errors } = prepareBook(values);
  assert.deepEqual(errors, {});
  assert.deepEqual(data, editable);
});

test("la edición solo envía los cambios y no altera los textos originales", () => {
  const original = { ...book, description: " Con espacios " };
  const values = initialValues(original);
  assert.deepEqual(prepareBook(values, original).data, {});
  values.pages = "204";
  assert.deepEqual(prepareBook(values, original).data, { pages: 204 });
});

test("la validación reúne los errores y evita borrar un ISBN guardado", () => {
  const values = initialValues(book);
  values.title = "  ";
  values.isbn = "";
  values.publishedYear = String(new Date().getFullYear() + 1);
  values.pages = "2.5";
  const { errors } = prepareBook(values, book);
  assert.deepEqual(Object.keys(errors).sort(), ["isbn", "pages", "publishedYear", "title"]);
});
