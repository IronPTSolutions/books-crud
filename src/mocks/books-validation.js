const textFields = ["title", "author", "description", "genre"];
const requiredFields = [...textFields, "publishedYear", "pages"];
const editableFields = [...requiredFields, "coverUrl", "isbn"];

function isValidIsbn(value) {
  if (typeof value !== "string") return false;
  const isbn = value.replace(/[ -]/g, "").toUpperCase();

  if (/^\d{9}[\dX]$/.test(isbn)) {
    // ISBN-10 usa pesos de 10 a 1 y permite X como último dígito.
    const sum = Array.from(isbn).reduce((total, char, index) => {
      const digit = char === "X" ? 10 : Number(char);
      return total + digit * (10 - index);
    }, 0);
    return sum % 11 === 0;
  }

  if (/^97[89]\d{10}$/.test(isbn)) {
    const sum = Array.from(isbn).reduce((total, char, index) => {
      return total + Number(char) * (index % 2 === 0 ? 1 : 3);
    }, 0);
    return sum % 10 === 0;
  }

  return false;
}

function isValidCoverUrl(value) {
  if (typeof value !== "string") return false;
  try {
    const { protocol } = new URL(value);
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

function validateField(field, value) {
  const label =
    field === "publishedYear" ? "Published year" : field[0].toUpperCase() + field.slice(1);

  if (value === undefined) return `${label} is required`;

  if (textFields.includes(field)) {
    if (typeof value !== "string") return `${label} must be a string`;
    if (!value.trim()) return `${label} is required`;
  } else if (field === "pages" || field === "publishedYear") {
    if (!Number.isInteger(value)) return `${label} must be an integer`;
    if (value <= 0) return `${label} must be greater than zero`;
    if (field === "publishedYear" && value > new Date().getFullYear()) {
      return "Published year cannot be in the future";
    }
  } else if (field === "coverUrl" && !isValidCoverUrl(value)) {
    return "Cover URL must be a valid HTTP or HTTPS URL";
  } else if (field === "isbn" && !isValidIsbn(value)) {
    return "ISBN must be a valid ISBN-10 or ISBN-13";
  }
}

export function readBookFields(request) {
  return request.json().catch(() => null).then(validateBookFields);

  function validateBookFields(body) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return { errors: { body: "A JSON object is required" } };
    }

    const fields = {};
    const errors = {};
    for (const field of editableFields) {
      // POST exige los campos obligatorios. PATCH solo valida los que recibe.
      const required = request.method === "POST" && requiredFields.includes(field);
      if (!required && !Object.hasOwn(body, field)) continue;

      const error = validateField(field, body[field]);
      if (error) errors[field] = error;
      else fields[field] = body[field];
    }

    return Object.keys(errors).length ? { errors } : { fields };
  }
}
