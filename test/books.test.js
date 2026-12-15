import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { setupServer } from "msw/node";
import { createBookHandlers } from "../src/mocks/books.js";

const baseUrl = "http://localhost:3000";
const server = setupServer();
const book = {
  title: "Cien años de soledad",
  author: "Gabriel García Márquez",
  description: "La historia de la familia Buendía en Macondo.",
  genre: "Realismo mágico",
  publishedYear: 1967,
  pages: 471,
};

let accessToken;

function resetAndLogin() {
  server.resetHandlers(...createBookHandlers(baseUrl));
  return fetch(`${baseUrl}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "demo@example.com", password: "123456" }),
  })
    .then((response) => {
      assert.equal(response.status, 200);
      return response.json();
    })
    .then((data) => {
      accessToken = data.accessToken;
    });
}

before(() => server.listen({ onUnhandledRequest: "error" }));
beforeEach(resetAndLogin);
after(() => server.close());

async function request(method, path, status, body) {
  const response = await fetch(`${baseUrl}/books${path}`, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
  assert.equal(response.status, status, `${method} /books${path}`);
  if (status === 204) {
    assert.equal(await response.text(), "");
    return;
  }
  return response.json();
}

test("el catálogo se regenera con 100 libros reproducibles y válidos", async () => {
  const books = await request("GET", "", 200);
  assert.equal(books.length, 100);
  assert.equal(new Set(books.map((item) => item.title)).size, 100);
  for (const [index, item] of books.entries()) {
    assert.equal(item.id, String(index + 1));
    assert.equal(new Date(item.createdAt).toISOString(), item.createdAt);
    assert.equal(item.createdAt, item.updatedAt);
    assert.match(item.isbn, /^97[89]\d{10}$/);
    assert.match(item.coverUrl, /^https:\/\//);
    // El mismo validador de la API debe aceptar todos los datos generados.
    await request("POST", "", 201, item);
  }
  return resetAndLogin()
    .then(() => request("GET", "", 200))
    .then((freshBooks) => assert.deepEqual(freshBooks, books));
});

test("crear, consultar, modificar y borrar se refleja en toda la colección", async () => {
  const created = await request("POST", "", 201, {
    ...book,
    id: "1",
    createdAt: "ayer",
    updatedAt: "hoy",
    extra: true,
  });
  const { createdAt } = created;
  assert.equal(new Date(createdAt).toISOString(), createdAt);
  assert.deepEqual(created, { ...book, id: "101", createdAt, updatedAt: createdAt });
  assert.deepEqual(await request("GET", "/101", 200), created);
  assert.deepEqual((await request("GET", "", 200)).at(-1), created);

  const updated = await request("PATCH", "/101", 200, { pages: 480, id: "2" });
  assert.deepEqual(updated, { ...created, pages: 480, updatedAt: updated.updatedAt });
  assert.deepEqual(await request("GET", "/101", 200), updated);
  assert.deepEqual((await request("GET", "", 200)).at(-1), updated);

  await request("DELETE", "/101", 204);
  assert.equal((await request("GET", "", 200)).length, 100);
  assert.deepEqual(await request("GET", "/101", 404), { message: "Book not found" });
  assert.equal((await request("POST", "", 201, book)).id, "102");
});

test("PATCH solo actualiza la fecha si cambia algún campo editable", async () => {
  const original = await request("GET", "/1", 200);
  for (const fields of [
    {},
    { id: "2", createdAt: null, updatedAt: 0, extra: 1 },
    { title: original.title },
  ]) {
    assert.deepEqual(await request("PATCH", "/1", 200, fields), original);
  }
  const changed = await request("PATCH", "/1", 200, { title: book.title });
  assert.ok(Date.parse(changed.updatedAt) > Date.parse(original.updatedAt));
  assert.deepEqual(changed, { ...original, title: book.title, updatedAt: changed.updatedAt });
});

test("POST exige los seis campos y devuelve juntos los errores documentados", async () => {
  const missing = await request("POST", "", 400, {});
  assert.deepEqual(Object.keys(missing.errors).sort(), Object.keys(book).sort());
  const invalid = await request("POST", "", 400, { ...book, title: "  ", pages: 0 });
  assert.deepEqual(invalid, {
    message: "Validation failed",
    errors: { title: "Title is required", pages: "Pages must be greater than zero" },
  });
  assert.equal((await request("GET", "", 200)).length, 100);
  assert.equal((await request("POST", "", 201, book)).id, "101");
});

test("una petición inválida no guarda cambios parciales", async () => {
  const original = await request("GET", "/1", 200);
  const invalid = {
    author: [false, null, " "],
    description: [[], ""],
    genre: [{}, "\n"],
    publishedYear: [0, -1, 2000.5, "2000", new Date().getFullYear() + 1],
    pages: [0, -1, 1.5, "123"],
    coverUrl: [null, 1, "", "/cover.jpg", "javascript:void(0)"],
    isbn: [null, 123, "", "123", "0306406153", "9780307474729", "4006381333931"],
  };
  for (const [field, values] of Object.entries(invalid)) {
    for (const value of values) {
      const result = await request("PATCH", "/1", 400, { title: "Cambio", [field]: value });
      assert.equal(result.message, "Validation failed");
      assert.deepEqual(Object.keys(result.errors), [field]);
    }
  }
  assert.deepEqual(await request("GET", "/1", 200), original);
});

test("acepta ISBN-10 e ISBN-13 válidos, con separadores, ceros iniciales y X", async () => {
  for (const isbn of [
    "0306406152",
    "0-8044-2957-X",
    "978 0 307 47472 8",
    "9780307474728",
    "9780307474728",
  ]) {
    const created = await request("POST", "", 201, {
      ...book,
      isbn,
      publishedYear: new Date().getFullYear(),
      pages: 1,
      coverUrl: "https://example.com/portada.jpg",
    });
    assert.equal(created.isbn, isbn);
  }
});

test("POST y PATCH rechazan cuerpos ausentes, JSON malformado y valores que no son objetos", async () => {
  for (const body of [undefined, "{", null, [], "false", '"texto"', 5]) {
    for (const [method, path] of [
      ["POST", ""],
      ["PATCH", "/1"],
    ]) {
      const { message, errors } = await request(method, path, 400, body);
      assert.equal(message, "Validation failed");
      assert.ok(errors.body);
    }
  }
});

test("la colección se puede vaciar y los libros eliminados devuelven 404", async () => {
  for (const { id } of await request("GET", "", 200)) {
    await request("DELETE", `/${id}`, 204);
  }
  assert.deepEqual(await request("GET", "", 200), []);
  for (const method of ["GET", "PATCH", "DELETE"]) {
    const result = await request(method, "/1", 404, method === "PATCH" ? book : undefined);
    assert.deepEqual(result, { message: "Book not found" });
  }
});
