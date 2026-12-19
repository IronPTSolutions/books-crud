import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import Login from "../../src/pages/login";
import AuthContext from "../../src/contexts/auth-context";

const credentials = { email: "ana@example.com", password: "secret" };

function renderLogin() {
  const user = userEvent.setup();
  const login = vi.fn().mockResolvedValue(undefined);

  render(
    <MemoryRouter initialEntries={["/login"]}>
      <AuthContext.Provider value={{ login }}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<h1>Crear cuenta</h1>} />
        </Routes>
      </AuthContext.Provider>
    </MemoryRouter>,
  );

  const email = screen.getByLabelText("Correo electrónico");
  const password = screen.getByLabelText("Contraseña");
  const submit = screen.getByRole("button", { name: "Iniciar sesión" });

  async function fillForm(values = credentials) {
    if (values.email) await user.type(email, values.email);
    if (values.password) await user.type(password, values.password);
  }

  return { user, login, email, password, submit, fillForm };
}

describe("Login Page", () => {
  describe("Initial rendering", () => {
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it("should render the login page", () => {
      const { submit } = renderLogin();

      expect(
        screen.getByRole("heading", { name: "Iniciar sesión", level: 1 }),
      ).toBeVisible();
      expect(submit).toBeEnabled();
      expect(submit.form).toHaveAttribute("aria-busy", "false");
    });

    it("should render empty email and password fields", () => {
      const { email, password } = renderLogin();

      expect(email).toHaveAttribute("type", "email");
      expect(password).toHaveAttribute("type", "password");
      for (const field of [email, password]) {
        expect(field).toHaveValue("");
        expect(field).toBeRequired();
        expect(field).toBeEnabled();
      }
    });

    it("should not render the name field", () => {
      renderLogin();

      expect(screen.queryByLabelText("Nombre")).not.toBeInTheDocument();
    });

    it("should not display an error initially", () => {
      renderLogin();

      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("should display demo credentials in development", () => {
      vi.stubEnv("DEV", true);
      renderLogin();

      expect(screen.getByText(/Cuenta de prueba/)).toHaveTextContent(
        "Cuenta de prueba · demo@example.com con contraseña 123456",
      );
    });

    it("should hide demo credentials in production", () => {
      vi.stubEnv("DEV", false);
      renderLogin();

      expect(screen.queryByText(/Cuenta de prueba/)).not.toBeInTheDocument();
      expect(screen.queryByText(/demo@example\.com/)).not.toBeInTheDocument();
      expect(screen.queryByText(/123456/)).not.toBeInTheDocument();
    });

    it("should navigate to the registration page", async () => {
      const { user, login } = renderLogin();

      expect(screen.getByText("¿No tienes cuenta?")).toBeVisible();
      await user.click(screen.getByRole("link", { name: "Regístrate" }));

      expect(await screen.findByRole("heading", { name: "Crear cuenta" })).toBeVisible();
      expect(login).not.toHaveBeenCalled();
    });
  });

  describe("Form interaction and validation", () => {
    it("should update the fields when typing", async () => {
      const { user, email, password, fillForm } = renderLogin();
      await fillForm();

      expect(email).toHaveValue(credentials.email);
      expect(password).toHaveValue(credentials.password);

      await user.clear(email);
      await user.type(email, "new@example.com");
      await user.type(password, "!");

      expect(email).toHaveValue("new@example.com");
      expect(password).toHaveValue("secret!");
    });

    it.each([
      ["an empty form", {}, ["email", "password"]],
      ["without an email", { password: credentials.password }, ["email"]],
      ["without a password", { email: credentials.email }, ["password"]],
      ["with an invalid email", { ...credentials, email: "invalid-email" }, ["email"]],
    ])("should not submit %s", async (_, values, invalidFields) => {
      const { user, login, submit, fillForm, email, password } = renderLogin();
      await fillForm(values);
      await user.click(submit);

      const fields = { email, password };
      for (const name of invalidFields) {
        expect(fields[name]).toBeInvalid();
      }
      expect(login).not.toHaveBeenCalled();
    });
  });

  describe("Form submission", () => {
    it("should submit valid credentials", async () => {
      const { user, login, submit, fillForm } = renderLogin();
      await fillForm();
      await user.click(submit);

      expect(login).toHaveBeenCalledTimes(1);
      expect(login).toHaveBeenCalledWith(credentials);
    });

    it("should submit the form by pressing Enter", async () => {
      const { user, login, fillForm } = renderLogin();
      await fillForm();
      await user.keyboard("{Enter}");

      expect(login).toHaveBeenCalledTimes(1);
      expect(login).toHaveBeenCalledWith(credentials);
    });

    it("should disable the form while submitting", async () => {
      const { user, login, email, password, submit, fillForm } = renderLogin();
      const request = Promise.withResolvers();
      login.mockReturnValueOnce(request.promise);
      await fillForm();
      await user.click(submit);

      expect(submit.form).toHaveAttribute("aria-busy", "true");
      expect(email).toBeDisabled();
      expect(password).toBeDisabled();
      expect(screen.getByRole("button", { name: "Enviando…" })).toBeDisabled();
      request.resolve();
    });

    it("should prevent multiple submissions", async () => {
      const { user, login, submit, fillForm } = renderLogin();
      const request = Promise.withResolvers();
      login.mockReturnValueOnce(request.promise);
      await fillForm();
      await user.dblClick(submit);
      // Exercise the submit guard even when the button is disabled.
      fireEvent.submit(submit.form);

      expect(login).toHaveBeenCalledTimes(1);
      request.resolve();
    });
  });

  describe("Error handling and recovery", () => {
    const message = "El correo o la contraseña son incorrectos.";
    const unauthorized = { response: { status: 401, data: { message } } };

    it.each([
      ["the API error message", unauthorized, message],
      [
        "a connection error",
        new Error("Network Error"),
        "No se pudo conectar con la API. Inténtalo de nuevo.",
      ],
      [
        "a fallback error when the API returns no message",
        { response: { status: 500, data: {} } },
        "No se pudo completar la solicitud.",
      ],
    ])("should display %s", async (_, error, expected) => {
      const { user, login, email, password, submit, fillForm } = renderLogin();
      login.mockRejectedValueOnce(error);
      await fillForm();
      await user.click(submit);

      expect(await screen.findByRole("alert")).toHaveTextContent(expected);
      expect(email).toBeEnabled();
      expect(password).toBeEnabled();
      expect(submit.form).toHaveAttribute("aria-busy", "false");
      expect(screen.getByRole("button", { name: "Iniciar sesión" })).toBeEnabled();
    });

    it("should allow retrying after a failed login", async () => {
      const { user, login, email, password, submit, fillForm } = renderLogin();
      login.mockRejectedValueOnce(unauthorized).mockRejectedValueOnce(unauthorized);
      await fillForm();
      await user.click(submit);

      expect(await screen.findByRole("alert")).toHaveTextContent(message);
      expect(email).toHaveValue(credentials.email);
      expect(password).toHaveValue(credentials.password);

      await user.clear(email);
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      await user.type(email, "new@example.com");
      await user.click(submit);

      expect(await screen.findByRole("alert")).toHaveTextContent(message);
      await user.type(password, "!");
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      await user.click(submit);

      expect(login).toHaveBeenCalledTimes(3);
      expect(login).toHaveBeenLastCalledWith({
        email: "new@example.com",
        password: "secret!",
      });
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });
});
