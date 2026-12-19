import { http, HttpResponse } from "msw";

function error(status, message) {
  return HttpResponse.json({ message }, { status });
}

function readCredentials(request, registering) {
  return request
    .json()
    .catch(() => null)
    .then((body) => {
      const { name, email, password } = body ?? {};
      if (registering && (typeof name !== "string" || !name.trim()))
        return null;
      if (
        typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      )
        return null;
      if (typeof password !== "string" || !password.trim()) return null;

      return {
        name: registering ? name.trim() : undefined,
        email: email.trim().toLowerCase(),
        password,
      };
    });
}

export function createAuthHandlers(baseUrl) {
  // Datos de prueba. Cada instancia del mock tiene sus propias cuentas y sesiones.
  const users = new Map([
    ["demo@example.com", { name: "Demo", password: "123456" }],
  ]);
  const sessions = new Map();

  function startSession(user, status) {
    // El mock asocia el token al usuario y solo devuelve el token al cliente.
    const accessToken = crypto.randomUUID();
    sessions.set(accessToken, user.email);

    // Clona el objeto user y elimina la contraseña para no devolverlo en la respuesta del API mock.
    const userResponse = { ...user };
    delete userResponse.password;

    return HttpResponse.json({ user: userResponse, accessToken }, { status });
  }

  function protect(handler) {
    return (args) => {
      // Solo ejecutamos la operación si el token de la cabecera sigue en el mapa.
      const header = args.request.headers.get("Authorization");
      const token = header?.match(/^Bearer (\S+)$/i)?.[1];
      if (!sessions.has(token)) return error(401, "La sesión no es válida.");
      return handler(args, token);
    };
  }

  function login({ request }) {
    return readCredentials(request, false).then((credentials) => {
      if (!credentials)
        return error(400, "Introduce un correo válido y una contraseña.");
      const { email, password } = credentials;

      const user = users.get(email);

      if (user?.password !== password) {
        return error(401, "El correo o la contraseña son incorrectos.");
      }

      return startSession(user, 200);
    });
  }

  function register({ request }) {
    return readCredentials(request, true).then((credentials) => {
      if (!credentials)
        return error(
          400,
          "Introduce un nombre, un correo válido y una contraseña.",
        );
      const { name, email, password } = credentials;
      if (users.has(email))
        return error(409, "Ya existe una cuenta con ese correo.");
      users.set(email, { name, password });

      const user = users.get(email);

      return startSession(user, 201);
    });
  }

  function logout(_args, token) {
    // Revocamos esta sesión y conservamos la cuenta para el siguiente login.
    sessions.delete(token);
    return new HttpResponse(null, { status: 204 });
  }

  const handlers = [
    http.post(`${baseUrl}/login`, login),
    http.post(`${baseUrl}/register`, register),
    http.post(`${baseUrl}/logout`, protect(logout)),
  ];

  return { handlers, protect };
}
