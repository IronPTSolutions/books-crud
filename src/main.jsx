import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "bootstrap/dist/css/bootstrap.min.css";
import "./index.css";
import App from "./app.jsx";
import AuthProvider from "./components/auth-provider.jsx";

const root = createRoot(document.getElementById("root"));

function startMocks() {
  // En producción Axios llama a la API configurada sin cargar MSW.
  if (!import.meta.env.DEV) return Promise.resolve();

  return Promise.all([import("msw/browser"), import("./mocks/books.js")]).then(
    ([{ setupWorker }, { createBookHandlers }]) => {
      const worker = setupWorker(
        ...createBookHandlers(import.meta.env.VITE_API_URL),
      );
      return worker.start();
    },
  );
}

// Esperamos al worker para que pueda interceptar la primera petición de React.
startMocks()
  .then(() => {
    root.render(
      <StrictMode>
        <BrowserRouter>
          <AuthProvider>
            <App />
          </AuthProvider>
        </BrowserRouter>
      </StrictMode>,
    );
  })
  .catch((error) => {
    console.error(error);
    root.render(<p role="alert">No se pudo iniciar la API de desarrollo.</p>);
  });
