import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./Navbar.css";

function Navbar() {
  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm sticky-top py-3">
      <div className="container">
        {/* Logo */}
        <a className="navbar-brand fw-bold text-danger fs-3" href="#">
          <i className="bi bi-book-half me-2"></i>Bookly
        </a>

        {/* Toggle button for mobile */}
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarNav"
          aria-controls="navbarNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        {/* Menu items */}
        <div className="collapse navbar-collapse justify-content-center" id="navbarNav">
          <ul className="navbar-nav mb-2 mb-lg-0">
            <li className="nav-item">
              <a className="nav-link active text-danger fw-semibold" aria-current="page" href="#">
                Home
              </a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#">About</a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#">Shop</a>
            </li>
            <li className="nav-item dropdown">
              <a
                className="nav-link dropdown-toggle"
                href="#"
                id="pagesDropdown"
                role="button"
                data-bs-toggle="dropdown"
                aria-expanded="false"
              >
                Pages
              </a>
              <ul className="dropdown-menu" aria-labelledby="pagesDropdown">
                <li><a className="dropdown-item" href="#">FAQ</a></li>
                <li><a className="dropdown-item" href="#">Terms & Conditions</a></li>
                <li><a className="dropdown-item" href="#">Privacy Policy</a></li>
              </ul>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#">Blogs</a>
            </li>
            <li className="nav-item">
              <a className="nav-link" href="#">Contact</a>
            </li>
          </ul>
        </div>

        {/* Right icons */}
        <div className="d-flex align-items-center gap-3">
          <i className="bi bi-search fs-5"></i>
          <i className="bi bi-person fs-5"></i>
          <i className="bi bi-heart fs-5"></i>
          <div className="position-relative">
            <i className="bi bi-cart3 fs-5"></i>
            <span className="badge bg-danger position-absolute top-0 start-100 translate-middle rounded-pill">
              2
            </span>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
