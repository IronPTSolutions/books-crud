import axios from "axios";

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

// Las páginas reciben directamente el JSON. Las respuestas 204 no tienen cuerpo.
http.interceptors.response.use(
  (response) => (response.status === 204 ? undefined : response.data),
  (error) => Promise.reject(error),
);

http.interceptors.response.use((response) => {
  console.debug("[api response]", response);

  return response;
});

export function attachSession(accessToken, onUnauthorized) {
  const authorization = `Bearer ${accessToken}`;
  const requestId = http.interceptors.request.use((config) => {
    // Axios añade el Bearer a libros y logout. Login y registro son públicos.
    if (config.url !== "/login" && config.url !== "/register") {
      config.headers.Authorization = authorization;
    }
    return config;
  });
  const responseId = http.interceptors.response.use(undefined, (error) => {
    // Solo invalidamos la sesión si la petición rechazada llevaba su token.
    if (
      error.response?.status === 401 &&
      error.config?.headers?.Authorization === authorization
    ) {
      onUnauthorized();
    }
    return Promise.reject(error);
  });

  // React ejecuta esta limpieza cuando cambia el token o se desmonta el proveedor.
  return () => {
    http.interceptors.request.eject(requestId);
    http.interceptors.response.eject(responseId);
  };
}

export function login(data) {
  return http.post("/login", data);
}

export function register(data) {
  return http.post("/register", data);
}

export function logout() {
  return http.post("/logout");
}

export function list() {
  return http.get("/books");
}

export function read(id) {
  return http.get(`/books/${id}`);
}

export function create(book) {
  return http.post("/books", book);
}

export function update(id, book) {
  return http.patch(`/books/${id}`, book);
}

function deleteBook(id) {
  return http.delete(`/books/${id}`);
}

export { deleteBook as delete };
