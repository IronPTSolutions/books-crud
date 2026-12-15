import { useContext, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import AuthContext from "./contexts/auth-context.js";
import Navbar from "./components/navbar.jsx";
import BookLayout from "./components/book-layout.jsx";
import BooksList from "./pages/books-list.jsx";
import BookCreate from "./pages/book-create.jsx";
import BookDetail from "./pages/book-detail.jsx";
import BookEdit from "./pages/book-edit.jsx";
import BookDelete from "./pages/book-delete.jsx";
import Login from "./pages/login.jsx";
import Register from "./pages/register.jsx";
import NotFound from "./pages/not-found.jsx";
import PrivateRoute from "./components/private-route.jsx";

export default function App() {
  const { isAuthenticated } = useContext(AuthContext);
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          <Route path="/" element={<Navigate to="/books" replace />} />
          <Route path="/login" element={isAuthenticated ? <Navigate to="/books" replace /> : <Login />} />
          <Route path="/register" element={isAuthenticated ? <Navigate to="/books" replace /> : <Register />} />
          {/* Una sola ruta padre protege todas las pantallas de libros. */}
          <Route element={<PrivateRoute />}>
            <Route path="/books" element={<BooksList />} />
            <Route path="/books/new" element={<BookCreate />} />
            <Route path="/books/:id" element={<BookLayout />}>
              <Route index element={<BookDetail />} />
              <Route path="edit" element={<BookEdit />} />
              <Route path="delete" element={<BookDelete />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </>
  );
}
