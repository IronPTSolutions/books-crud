# API REST de libros

Puedes importar la [especificación OpenAPI](./openapi.yaml) en Swagger Editor o Postman para explorar las rutas y sus ejemplos.

Esta API permite crear, consultar, actualizar y eliminar libros desde una aplicación React. Estas cuatro operaciones se conocen como **CRUD** (*Create, Read, Update, Delete*). La lectura se divide en dos rutas porque podemos consultar la colección completa o un solo libro.

| Acción | Método HTTP | Ruta | Éxito | Errores | Respuesta de éxito |
| --- | --- | --- | --- | --- | --- |
| Crear (CREATE) | `POST` | `/books` | `201` | `400`, `401` | Libro creado |
| Listar (LIST) | `GET` | `/books` | `200` | `401` | Array de libros |
| Ver detalle (DETAIL) | `GET` | `/books/:id` | `200` | `401`, `404` | Libro solicitado |
| Actualizar (UPDATE) | `PATCH` | `/books/:id` | `200` | `400`, `401`, `404` | Libro actualizado |
| Eliminar (DELETE) | `DELETE` | `/books/:id` | `204` | `401`, `404` | Sin cuerpo |

## Autenticación

| Ruta | Datos JSON | Resultado | Errores |
| --- | --- | --- | --- |
| `POST /register` | `name`, `email`, `password` | `201` con `{ "accessToken": "…" }` | `400` datos inválidos, `409` correo registrado |
| `POST /login` | `email`, `password` | `200` con `{ "accessToken": "…" }` | `400` datos inválidos, `401` credenciales incorrectas |
| `POST /logout` | Sin cuerpo | `204` sin cuerpo, revoca el token enviado | `401` sesión inválida |

El registro inicia sesión automáticamente. Axios incluye la cabecera `Authorization: Bearer <accessToken>` en las cinco operaciones de libros y en el cierre de sesión. Si el token falta o ya no es válido, el mock devuelve `401` y la aplicación vuelve a `/login`.

El mock es una simulación para desarrollo. Usa datos ficticios. El token de React, las sesiones y las cuentas del mock viven en memoria por pestaña. **Cerrar sesión** conserva las cuentas y el catálogo, de modo que puedes volver a entrar con el mismo correo y contraseña. Al recargar se cierran las sesiones y solo queda la cuenta de prueba.

## Probar el mock en el navegador

Instala las dependencias con `npm ci`, copia `.env.example` a `.env` si aún no existe y ejecuta `npm run dev`. Abre la dirección que muestra Vite. En desarrollo, Mock Service Worker (MSW) intercepta las peticiones a `VITE_API_URL` y permite probar las cinco operaciones sin arrancar un servidor de API.

En **Iniciar sesión** (`/login`), usa `demo@example.com` con la contraseña `123456` o pulsa **Registrarse** (`/register`) para crear una cuenta. Ambas opciones llevan al catálogo.

1. En **Catálogo** (`/books`) encontrarás 100 libros de ejemplo con identificadores del `"1"` al `"100"`. Puedes buscar por título o autor.
2. Selecciona una tarjeta para abrir la ficha del libro (`/books/:id`).
3. Pulsa **Nuevo libro** (`/books/new`), completa los seis campos obligatorios y pulsa **Crear libro**. Se abrirá la ficha del libro creado. El primero tendrá el ID `"101"`.
4. Pulsa **Editar libro** (`/books/:id/edit`), cambia la sinopsis y guarda los cambios. La aplicación envía solo los campos modificados. Puedes sustituir un ISBN o una URL de portada ya guardados. La API rechaza dejarlos vacíos.
5. Pulsa **Eliminar libro** (`/books/:id/delete`). Puedes cancelar para volver a la ficha o confirmar para eliminarlo y volver al catálogo. Los identificadores eliminados no se reutilizan durante la sesión.

Las rutas de pantalla pertenecen a React Router. Las peticiones HTTP usan las rutas de la tabla anterior bajo `VITE_API_URL`. La compilación de producción necesita una API real y un servidor que entregue `index.html` al abrir directamente una ruta de la aplicación.

**La colección vive en la memoria de cada pestaña.** Al recargar se recuperan los mismos 100 libros iniciales. Puedes ejecutar `npm test` para comprobar las rutas y sus errores con MSW en Node.

El mock aplica las siguientes reglas al recibir un `POST` o un `PATCH`.

- Ignora los campos desconocidos y los gestionados por el servidor. Un `PATCH` con `{}` o sin cambios efectivos devuelve el libro con `200` y conserva `updatedAt`.
- Acepta portadas con URL HTTP o HTTPS e ISBN con o sin espacios o guiones. Comprueba el dígito de control y permite que varios ejemplares tengan el mismo ISBN.
- Un cuerpo ausente, un JSON malformado o un valor que no sea un objeto devuelve `400` con el detalle en `errors.body`. Si hay varios campos inválidos, devuelve todos los errores juntos y conserva los datos anteriores.

## Probar la API con Postman

Postman envía las peticiones directamente al servidor configurado en `host`. El mock del navegador solo intercepta peticiones de la aplicación.

1. Importa la [colección de Postman](./books-crud.postman_collection.json). Puedes consultar los ejemplos de respuesta guardados incluso sin un servidor en marcha.
2. En la pestaña **Variables** de la colección, cambia `host` por la URL base de tu API de pruebas, sin barra final. El valor inicial es `http://localhost:3000`.
3. Envía `POST {{host}}/login` con un correo y una contraseña de tu servidor de pruebas. Copia el token devuelto a la variable local `accessToken` de la colección. Postman añadirá el prefijo `Bearer`.
4. Envía `POST {{host}}/books`. Si la creación tiene éxito, Postman guarda el `id` recibido en `bookId`.
5. Lista los libros y consulta el detalle. Las peticiones de detalle, edición y borrado usan `{{host}}/books/{{bookId}}`. También puedes asignar a `bookId` el identificador de un libro existente.

**Al ejecutar la colección completa, la última petición elimina el libro creado y vacía `bookId`.** Si quieres conservarlo, omite `DELETE`.

## Convenciones

- `/books` representa la colección. En `/books/:id`, sustituye `:id` por el identificador del libro. Por ejemplo, `/books/1` identifica el libro con `id` igual a `"1"`.
- Envía los cuerpos de `POST` y `PATCH` en JSON con la cabecera `Content-Type: application/json`. Las peticiones `GET` y `DELETE` se envían sin cuerpo.
- Las respuestas con cuerpo usan JSON. Al consultar un libro, el título se lee con `book.title`. Al consultar la colección, se puede recorrer el array con `books.map(...)`.

## Modelo de datos · Book

| Campo | Tipo JSON | Al crear | Descripción y validación |
| --- | --- | --- | --- |
| `id` | `string` | Automático | Identificador único generado por el servidor. |
| `title` | `string` | Obligatorio | Título del libro. |
| `author` | `string` | Obligatorio | Nombre del autor o autora. |
| `description` | `string` | Obligatorio | Sinopsis del libro. |
| `genre` | `string` | Obligatorio | Género literario. |
| `publishedYear` | `number` | Obligatorio | Año de publicación. Debe ser un entero positivo menor o igual al año actual. |
| `pages` | `number` | Obligatorio | Número de páginas. Debe ser un entero mayor que cero. |
| `coverUrl` | `string` | Opcional | URL válida de la imagen de portada. |
| `isbn` | `string` | Opcional | ISBN-10 o ISBN-13 válido. |
| `createdAt` | `string` | Automático | Fecha y hora de creación en formato ISO 8601. |
| `updatedAt` | `string` | Automático | Fecha y hora de la última modificación en formato ISO 8601. |

Los textos obligatorios deben contener al menos un carácter distinto de un espacio en blanco. Los campos opcionales se pueden omitir. Si se envían, deben cumplir sus reglas de validación.

El servidor gestiona `id`, `createdAt` y `updatedAt`. Omite estos tres campos al crear o editar un libro. Desde un formulario de React, convierte `publishedYear` y `pages` a números antes de enviarlos. Mantén `isbn` como texto para conservar los posibles ceros iniciales.

## 1. Crear un libro · `POST /books`

Envía los datos del libro a la colección. La creación es síncrona. Cuando el servidor responde con `201 Created`, el libro ya está guardado y se puede consultar por su `id`.

### Cuerpo de la petición

```json
{
  "title": "Cien años de soledad",
  "author": "Gabriel García Márquez",
  "description": "La historia de la familia Buendía en el pueblo ficticio de Macondo.",
  "genre": "Realismo mágico",
  "publishedYear": 1967,
  "pages": 471,
  "coverUrl": "https://example.com/covers/cien-anos-de-soledad.jpg",
  "isbn": "9780307474728"
}
```

### Respuesta · `201 Created`

```json
{
  "id": "1",
  "title": "Cien años de soledad",
  "author": "Gabriel García Márquez",
  "description": "La historia de la familia Buendía en el pueblo ficticio de Macondo.",
  "genre": "Realismo mágico",
  "publishedYear": 1967,
  "pages": 471,
  "coverUrl": "https://example.com/covers/cien-anos-de-soledad.jpg",
  "isbn": "9780307474728",
  "createdAt": "2026-12-15T10:00:00.000Z",
  "updatedAt": "2026-12-15T10:00:00.000Z"
}
```

**Error posible.** `400 Bad Request` si falta un campo obligatorio o algún valor es inválido.

## 2. Listar los libros · `GET /books`

Devuelve la colección completa. Si acabamos de crear el primer libro, el array contiene un único objeto.

### Respuesta · `200 OK`

```json
[
  {
    "id": "1",
    "title": "Cien años de soledad",
    "author": "Gabriel García Márquez",
    "description": "La historia de la familia Buendía en el pueblo ficticio de Macondo.",
    "genre": "Realismo mágico",
    "publishedYear": 1967,
    "pages": 471,
    "coverUrl": "https://example.com/covers/cien-anos-de-soledad.jpg",
    "isbn": "9780307474728",
    "createdAt": "2026-12-15T10:00:00.000Z",
    "updatedAt": "2026-12-15T10:00:00.000Z"
  }
]
```

Una colección vacía también devuelve `200 OK` con un array vacío (`[]`). En React, puedes comprobar `books.length === 0` para mostrar el mensaje «Todavía no hay libros».

## 3. Consultar un libro · `GET /books/:id`

Usa el `id` devuelto al crear el libro. La petición `GET /books/1` devuelve directamente el objeto de ese libro.

### Respuesta · `200 OK`

```json
{
  "id": "1",
  "title": "Cien años de soledad",
  "author": "Gabriel García Márquez",
  "description": "La historia de la familia Buendía en el pueblo ficticio de Macondo.",
  "genre": "Realismo mágico",
  "publishedYear": 1967,
  "pages": 471,
  "coverUrl": "https://example.com/covers/cien-anos-de-soledad.jpg",
  "isbn": "9780307474728",
  "createdAt": "2026-12-15T10:00:00.000Z",
  "updatedAt": "2026-12-15T10:00:00.000Z"
}
```

**Error posible.** `404 Not Found` si no existe un libro con ese `id`.

## 4. Actualizar un libro · `PATCH /books/:id`

`PATCH` permite una actualización parcial. Envía solo los campos que quieras cambiar. Los demás conservan su valor, incluso si eran obligatorios al crear el libro.

### Cuerpo de la petición · `PATCH /books/1`

```json
{
  "description": "Siete generaciones de la familia Buendía viven el auge y la caída de Macondo."
}
```

### Respuesta · `200 OK`

El servidor devuelve el libro completo con la nueva sinopsis y la fecha `updatedAt` actualizada.

```json
{
  "id": "1",
  "title": "Cien años de soledad",
  "author": "Gabriel García Márquez",
  "description": "Siete generaciones de la familia Buendía viven el auge y la caída de Macondo.",
  "genre": "Realismo mágico",
  "publishedYear": 1967,
  "pages": 471,
  "coverUrl": "https://example.com/covers/cien-anos-de-soledad.jpg",
  "isbn": "9780307474728",
  "createdAt": "2026-12-15T10:00:00.000Z",
  "updatedAt": "2026-12-15T10:15:00.000Z"
}
```

**Errores posibles**

- `400 Bad Request` si alguno de los campos enviados incumple las reglas de validación.
- `404 Not Found` si no existe un libro con ese `id`.

## 5. Eliminar un libro · `DELETE /books/:id`

La petición `DELETE /books/1` elimina el libro del ejemplo.

### Respuesta · `204 No Content`

El servidor confirma el borrado sin enviar un cuerpo de respuesta. Si usas `fetch`, evita llamar a `response.json()` cuando recibas un `204`, porque no hay JSON que leer.

**Error posible.** `404 Not Found` si el libro no existe o ya se eliminó.

Tras borrar el único libro de la colección, `GET /books` devuelve `200` con `[]` y `GET /books/1` devuelve `404`.

## Formato de los errores

Todas las respuestas de error incluyen un campo `message` con una descripción general.

### `400 Bad Request` · Datos inválidos

Si el formulario envía un título vacío y cero páginas, el servidor indica qué campos hay que corregir. En React, puedes mostrar `errors.title` y `errors.pages` junto a los controles correspondientes.

```json
{
  "message": "Validation failed",
  "errors": {
    "title": "Title is required",
    "pages": "Pages must be greater than zero"
  }
}
```

### `404 Not Found` · Libro inexistente

Este error se aplica al consultar, actualizar o eliminar un libro por su identificador.

```json
{
  "message": "Book not found"
}
```
