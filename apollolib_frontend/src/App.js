import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap/dist/js/bootstrap.bundle.min.js";
import MainLayout from "./layouts/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";

import {
  publicRoutes,
  readerRoutes,
  librarianRoutes,
  adminRoutes,
} from "./routesConfig";

import HomePage from "./pages/Guest/HomePage";
function App() {
  return (
    <Router>
      <Routes>
        {/* PUBLIC */}
        {publicRoutes.map((r) => (
          <Route key={r.path} path={r.path} element={r.element} />
        ))}

        {/* READER */}
        {readerRoutes.map((r) => (
          <Route
            key={r.path}
            path={r.path}
            element={
              <ProtectedRoute allowedRoles={r.roles}>
                {r.element}
              </ProtectedRoute>
            }
          />
        ))}

        {/* LIBRARIAN + ADMIN */}
        <Route element={<MainLayout />}>
          {[...librarianRoutes, ...adminRoutes].map((r) => (
            <Route
              key={r.path}
              path={r.path}
              element={
                <ProtectedRoute allowedRoles={r.roles}>
                  {r.element}
                </ProtectedRoute>
              }
            />
          ))}
        </Route>

        {/* fallback */}
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Router>
  );
}

export default App;
