import assert from "node:assert/strict";
import { after, before, beforeEach, test } from "node:test";
import { setupServer } from "msw/node";
import { createBookHandlers } from "../src/mocks/books.js";

const server = setupServer();
const baseUrl = "http://localhost:3000";
const account = { name: "Ana", email: "ana@example.com", password: "prueba" };
const credentials = { email: account.email, password: account.password };

function reset() {
  // Cada prueba usa los mismos handlers que el navegador con una sesión limpia.
  server.resetHandlers(...createBookHandlers(baseUrl));
}

before(() => server.listen({ onUnhandledRequest: "error" }));
beforeEach(reset);
after(() => server.close());

function request(method, path, status, body, authorization) {
  const headers = { "Content-Type": "application/json" };
  if (authorization) headers.Authorization = authorization;
  return fetch(baseUrl + path, { method, headers, body: JSON.stringify(body) })
    .then((response) => {
      assert.equal(response.status, status, `${method} ${path}`);
      if (status === 204) return response.text().then((text) => assert.equal(text, ""));
      return response.json();
    });
}

test("el registro inicia sesión y permite volver a entrar tras cerrar sesión", () => {
  let bearer;
  return request("POST", "/register", 201, account)
    .then((data) => {
      assert.deepEqual(Object.keys(data), ["accessToken"]);
      assert.ok(data.accessToken);
      bearer = `Bearer ${data.accessToken}`;
      return request("GET", "/books", 200, undefined, bearer);
    })
    .then((books) => {
      assert.equal(books.length, 100);
      return request("POST", "/logout", 204, undefined, bearer);
    })
    .then(() => request("GET", "/books", 401, undefined, bearer))
    .then(() => request("POST", "/logout", 401, undefined, bearer))
    .then(() => request("POST", "/login", 200, credentials))
    .then(({ accessToken }) => {
      assert.notEqual(`Bearer ${accessToken}`, bearer);
      return request("GET", "/books/1", 200, undefined, `Bearer ${accessToken}`);
    });
});

test("rechaza datos inválidos, correos duplicados y credenciales incorrectas", () => {
  return request("POST", "/register", 400, { ...account, name: " " })
    .then(() => request("POST", "/login", 400, { ...credentials, email: "inválido" }))
    .then(() => request("POST", "/login", 401, credentials))
    .then(() => request("POST", "/register", 201, account))
    .then(() => request("POST", "/register", 409, { ...account, email: " ANA@example.com " }))
    .then(() => request("POST", "/login", 401, { ...credentials, password: "incorrecta" }))
    .then((data) => {
      assert.ok(data.message);
      assert.equal(data.accessToken, undefined);
    });
});

test("las cinco operaciones exigen un Bearer válido antes de procesar los datos", () => {
  const routes = [
    ["GET", "/books"], ["GET", "/books/1"], ["POST", "/books"],
    ["PATCH", "/books/1"], ["DELETE", "/books/1"], ["POST", "/logout"],
  ];
  return Promise.all(routes.flatMap(([method, path]) =>
    [undefined, "Bearer mockAccessToken", "Basic abc"].map((header) =>
      request(method, path, 401, undefined, header),
    ),
  ));
});

test("reiniciar el mock elimina cuentas y sesiones creadas", () => {
  return request("POST", "/register", 201, account)
    .then(({ accessToken }) => {
      reset();
      return request("GET", "/books", 401, undefined, `Bearer ${accessToken}`);
    })
    .then(() => request("POST", "/login", 401, credentials));
});
