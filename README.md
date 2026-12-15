# Biblioteca · CRUD de libros con React y MSW

Aplicación para explorar y gestionar un catálogo de 100 libros ficticios. Permite crear una cuenta, iniciar sesión, buscar por título o autor, consultar fichas, crear y editar libros y confirmar su eliminación.

El proyecto usa React, React Router, Axios y Bootstrap 6. En desarrollo, **Mock Service Worker (MSW)** simula la API en el navegador. Puedes probar el recorrido completo desde el formulario de login hasta una petición autenticada sin levantar un servidor de API.

## Arranque rápido

Usa Node.js 22.12 o posterior y npm. Desde la raíz del proyecto, ejecuta estos comandos. Omite la copia si ya tienes un archivo `.env`.

```sh
npm ci
cp .env.example .env
npm run dev
```

Abre la dirección que muestra Vite. Entra con **demo@example.com** y la contraseña **123456** o pulsa **Registrarse** para crear una cuenta. Usa datos ficticios.

El valor de ejemplo es `VITE_API_URL=http://localhost:3000`. Axios usa esa dirección para construir las peticiones y MSW la usa para reconocerlas. Abre la aplicación en la dirección de **Vite**, aunque el puerto de la API sea distinto.

## Pantallas y operaciones

| Ruta de React Router | Funcionalidad | Petición a la API |
| --- | --- | --- |
| `/login` | Iniciar sesión | `POST /login` |
| `/register` | Crear una cuenta e iniciar sesión | `POST /register` |
| `/books` | Listar y buscar libros | `GET /books` |
| `/books/new` | Crear un libro | `POST /books` |
| `/books/:id` | Consultar la ficha | `GET /books/:id` |
| `/books/:id/edit` | Guardar los campos modificados | `PATCH /books/:id` |
| `/books/:id/delete` | Confirmar o cancelar el borrado | `DELETE /books/:id` al confirmar |

La búsqueda se aplica en React sobre la colección descargada y se conserva en la URL mediante `?q=`. La ficha, la edición y el borrado comparten el libro que carga [BookLayout](src/components/book-layout.jsx). Los formularios son controlados con `useState` y las peticiones usan `.then()` y `.catch()`.

## Cómo simula MSW la API

1. En [main.jsx](src/main.jsx), `startMocks()` comprueba `import.meta.env.DEV`. En desarrollo carga MSW, registra los manejadores con `setupWorker` y espera a que termine `worker.start()` antes de renderizar React.
2. En [mocks/books.js](src/mocks/books.js), `createBookHandlers(baseUrl)` reúne los manejadores de autenticación y libros. Cada uno relaciona un método y una URL con una función que devuelve una respuesta HTTP.
3. Cuando Axios envía una petición, MSW la intercepta si coincide con un manejador. Por ejemplo, `http.get(collection, protect(...))` comprueba la sesión antes de responder con el catálogo.

El catálogo se genera una vez por pestaña con [Faker y una semilla fija](src/mocks/books-data.js). Las altas, ediciones y eliminaciones modifican el mismo array en memoria. Las cuentas y las sesiones se guardan en dos mapas de [mocks/auth.js](src/mocks/auth.js). Crear los manejadores de autenticación una sola vez permite que el login y las operaciones protegidas consulten las mismas sesiones.

| Acción | Estado de la aplicación |
| --- | --- |
| Navegar entre pantallas | Se conservan el token, las cuentas y los cambios del catálogo. |
| Cerrar sesión | Se revoca el token actual. Puedes volver a entrar con la misma cuenta y ver los cambios. |
| Recargar la pestaña | Se pierde la sesión, desaparecen las cuentas nuevas y se recuperan la cuenta de prueba y los 100 libros iniciales. |

## Del login a la cabecera Authorization

### 1. Enviar las credenciales

[Login](src/pages/login.jsx) obtiene `login` de `AuthContext` y se lo pasa a [AuthForm](src/components/auth-form.jsx) como `onSubmit`. Al enviar el formulario, [AuthProvider](src/components/auth-provider.jsx) llama a `booksService.login(values)`. El servicio hace una petición como esta.

```http
POST /login HTTP/1.1
Content-Type: application/json

{"email":"demo@example.com","password":"123456"}
```

El mock comprueba las credenciales, genera un identificador ficticio con `crypto.randomUUID()`, lo asocia al correo en `sessions` y responde con `200`. El registro también inicia sesión y devuelve el mismo formato con `201`.

```json
{ "accessToken": "ef73816c-1d13-49cb-a686-24945b7622ac" }
```

### 2. Guardar el token en React

El interceptor de respuesta de [books-service.js](src/services/books-service.js) entrega directamente `response.data`. Por eso el proveedor puede leer `data.accessToken` en la función que recibe el resultado de la promesa.

```js
function startSession(data) {
  setAccessToken(data.accessToken);
}

function login(values) {
  return booksService.login(values).then(startSession);
}
```

**El token vive en el estado de React.** El contexto comparte `isAuthenticated`, `login`, `register` y `logout` con los componentes. Las páginas pueden consultar si hay sesión sin leer el token ni guardarlo en `localStorage` o `sessionStorage`.

### 3. Enviar el token con Axios

Cuando cambia el token, `useLayoutEffect` en el proveedor llama a `attachSession` antes de que las páginas privadas pidan datos. Esta función instala un interceptor de petición que añade la cabecera a las operaciones de libros y al cierre de sesión. El login y el registro quedan excluidos.

```http
GET /books HTTP/1.1
Authorization: Bearer ef73816c-1d13-49cb-a686-24945b7622ac
```

Así, el catálogo solo tiene que llamar a `booksService.list()`. Al cambiar o eliminar el token, React ejecuta la limpieza de `attachSession` y Axios retira los interceptores de esa sesión con `eject`.

## Cómo se protegen las rutas

**React Router controla qué pantalla se muestra.** En [app.jsx](src/app.jsx), todas las rutas de libros están agrupadas bajo [PrivateRoute](src/components/private-route.jsx). Si hay sesión, `<Outlet />` renderiza la ruta hija. Si falta, `<Navigate to="/login" replace />` lleva al login antes de montar la página privada. Al completar el login o el registro, React Router redirige al catálogo.

**La API comprueba cada petición.** En [mocks/auth.js](src/mocks/auth.js), `protect` extrae el token de la cabecera y comprueba que exista en `sessions`. Si falta o ya se revocó, responde con `401` sin ejecutar la operación. Esto también se aplica a una petición hecha directamente, fuera de React Router.

- Un `401` en el login muestra un error de credenciales en el formulario.
- Un `401` en una petición que llevaba el token actual hace que el proveedor borre la sesión y la ruta protegida vuelva al login.
- Al pulsar **Cerrar sesión**, Axios envía `POST /logout` con el token. MSW lo elimina de `sessions` y responde con `204`. React vacía el estado del token.

### Compruébalo en el navegador

1. Ejecuta `npm run dev`, abre las herramientas de desarrollo y selecciona **Red / Network**. Filtra por **Fetch/XHR**.
2. Inicia sesión. En la respuesta de `POST /login`, localiza `accessToken`.
3. Abre `GET /books` y compara la cabecera de solicitud `Authorization` con el token del paso anterior. Debe llevar el prefijo `Bearer` seguido de un espacio.
4. Cierra sesión, comprueba el `204` de `POST /logout` y abre `/books`. La aplicación debe llevarte a `/login`.

## Pruebas y compilación

| Comando | Resultado |
| --- | --- |
| `npm test` | Ejecuta las pruebas de autenticación, CRUD y preparación de formularios con Node.js. |
| `npm run lint` | Revisa el código con Oxlint. |
| `npm run build` | Genera la aplicación de producción en `dist/`. |
| `npm run preview` | Sirve localmente la compilación de producción. |

Las [pruebas de autenticación](test/auth.test.js) y las [pruebas de libros](test/books.test.js) reutilizan los manejadores de MSW con `setupServer` en Node.js. Cada prueba crea una instancia nueva para aislar sus datos.

La compilación de producción y su vista previa necesitan una API real en `VITE_API_URL`. MSW solo se inicia en desarrollo. Postman también necesita un servidor accesible, ya que las peticiones externas quedan fuera del navegador de la aplicación.

Consulta la [guía de la API](docs/API_DOCS.md), la [especificación OpenAPI](docs/openapi.yaml) y la [colección de Postman](docs/books-crud.postman_collection.json) para ver los campos, las validaciones y los ejemplos de respuesta.
