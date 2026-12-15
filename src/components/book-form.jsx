import { useState } from "react";
import { Link } from "react-router";
import ErrorAlert from "./error-alert.jsx";
import { fields, initialValues, prepareBook } from "../utils/book-form.js";

export default function BookForm({ book, onSave }) {
  const [values, setValues] = useState(() => initialValues(book));
  const [errors, setErrors] = useState({});
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues({ ...values, [name]: value });
    setErrors({ ...errors, [name]: undefined });
    setError(null);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const result = prepareBook(values, book);
    setErrors(result.errors);
    setError(null);
    if (Object.keys(result.errors).length) return;

    setSaving(true);
    onSave(result.data).catch((err) => {
      const fieldErrors = err.response?.data?.errors;
      if (fieldErrors) {
        setErrors({
          ...fieldErrors,
          ...(fieldErrors.isbn && { isbn: "Introduce un ISBN-10 o ISBN-13 válido." }),
          ...(fieldErrors.coverUrl && { coverUrl: "Introduce una URL HTTP o HTTPS válida." }),
        });
      }
      setError(err);
      setSaving(false);
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <fieldset className="row g-5" disabled={saving}>
        {fields.map(({ name, label, type, optional, wide }) => {
          const Control = name === "description" ? "textarea" : "input";
          return (
            <div className={wide ? "col-12" : "sm:col-6"} key={name}>
              <label className="form-label" htmlFor={name}>
                {label} {optional && <span>(opcional)</span>}
              </label>
              <Control
                id={name}
                name={name}
                type={type}
                rows={Control === "textarea" ? 4 : undefined}
                className={errors[name] ? "form-control is-invalid" : "form-control"}
                required={!optional}
                value={values[name]}
                onChange={handleChange}
                aria-invalid={Boolean(errors[name])}
                aria-describedby={errors[name] ? `${name}-error` : undefined}
              />
              {errors[name] && <div id={`${name}-error`} className="invalid-feedback">{errors[name]}</div>}
            </div>
          );
        })}
      </fieldset>
      <ErrorAlert error={error} />
      <div className="d-flex flex-wrap gap-4 mt-7">
        <button className="btn-solid theme-primary" type="submit" disabled={saving}>
          {saving ? "Guardando…" : book ? "Guardar cambios" : "Crear libro"}
        </button>
        {!saving && <Link className="btn" to={book ? ".." : "/books"}>Cancelar</Link>}
      </div>
    </form>
  );
}
