export const fields = [
  { name: "title", label: "Título", wide: true },
  { name: "author", label: "Autor" },
  { name: "genre", label: "Género" },
  { name: "publishedYear", label: "Año de publicación", type: "number" },
  { name: "pages", label: "Páginas", type: "number" },
  { name: "description", label: "Sinopsis", wide: true },
  { name: "coverUrl", label: "URL de la portada", type: "url", optional: true },
  { name: "isbn", label: "ISBN", optional: true },
];

export function initialValues(book) {
  return Object.fromEntries(fields.map(({ name }) => [name, String(book?.[name] ?? "")]));
}

export function prepareBook(values, book) {
  const data = {};
  const errors = {};

  for (const { name, type, optional } of fields) {
    // Al editar, omitimos los campos intactos para enviar un PATCH parcial.
    if (book && values[name] === String(book[name] ?? "")) continue;

    const text = values[name].trim();
    if (!text) {
      if (!optional) errors[name] = "Este campo es obligatorio.";
      else if (book?.[name]) errors[name] = "Puedes sustituir este valor, pero no dejarlo vacío.";
      continue;
    }

    const value = type === "number" ? Number(text) : text;
    if (type === "number" && (!Number.isInteger(value) || value <= 0)) {
      errors[name] = "Introduce un número entero mayor que cero.";
    } else if (name === "publishedYear" && value > new Date().getFullYear()) {
      errors[name] = "El año de publicación no puede ser futuro.";
    }

    if (value !== book?.[name]) data[name] = value;
  }
  return { data, errors };
}
