import React, { useEffect, useState, useContext } from "react";
import { AuthContext } from "../api/AuthProvider";
import { wishlistApi } from "../api/wishlistApi";
import { showError, showSuccess } from "./Alert";
import { useNavigate } from "react-router-dom";

function WishListSidebar({ show, onClose }) {
  const { account } = useContext(AuthContext);
  const [wishlist, setWishlist] = useState([]);
  const navigate = useNavigate();

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  useEffect(() => {
    if (show && account) {
      wishlistApi
        .getByAccount(account.accountId)
        .then((res) => {
          setWishlist(res.data);
          setCurrentPage(1); // reset về trang 1 khi mở sidebar
        })
        .catch(() => showError("Không thể tải danh sách yêu thích"));
    }
  }, [show, account]);

  const totalPages = Math.ceil(wishlist.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = wishlist.slice(startIndex, startIndex + itemsPerPage);

  const handleRemove = async (bookId, e) => {
    e.stopPropagation();
    try {
      await wishlistApi.remove(account.accountId, bookId);

      setWishlist((prev) => {
        const updated = prev.filter((b) => b.bookId !== bookId);
        const maxPage = Math.max(1, Math.ceil(updated.length / itemsPerPage));

        if (currentPage > maxPage) setCurrentPage(maxPage);

        return updated;
      });

      showSuccess("Đã xóa khỏi Wishlist!");
      window.dispatchEvent(new Event("wishlistUpdated"));
    } catch {
      showError("Xóa thất bại!");
    }
  };

  const handleBookClick = (bookId) => {
    navigate(`/book/${bookId}`);
  };

  return (
    <>
      {show && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50"
          onClick={onClose}
          style={{ zIndex: 1049 }}
        ></div>
      )}

      <div
        className="position-fixed top-0 end-0 bg-white h-100 shadow-lg d-flex flex-column border-start border-danger border-4"
        style={{
          width: "420px",
          zIndex: 1050,
          transition: "transform 0.4s ease",
          transform: show ? "translateX(0)" : "translateX(100%)",
          borderTopLeftRadius: "10px",
          borderBottomLeftRadius: "10px",
        }}
      >
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center px-4 py-3 border-bottom bg-light">
          <h5 className="text-danger fw-bold mb-0">
            <i className="bi bi-heart-fill me-2"></i>Yêu thích
          </h5>
          <button
            className="btn btn-sm btn-outline-danger rounded-pill px-3"
            onClick={onClose}
          >
            <i className="bi bi-x-circle me-1"></i>Đóng
          </button>
        </div>

        {/* Body */}
        <div className="flex-grow-1 overflow-auto p-3">
          {wishlist.length === 0 ? (
            <p className="text-center text-muted mt-5">Chưa có sách nào</p>
          ) : (
            currentItems.map((item) => (
              <div
                key={item.bookId}
                className="d-flex align-items-center justify-content-between border rounded-3 p-2 mb-3 shadow-sm bg-white"
                onClick={() => handleBookClick(item.bookId)}
              >
                <img
                  src={item.image}
                  alt={item.bookName}
                  className="rounded"
                  width="60"
                  height="80"
                  style={{ objectFit: "cover" }}
                />

                <div className="flex-grow-1 mx-3">
                  <h6 className="fw-bold mb-1">{item.bookName}</h6>
                  <p className="text-muted small mb-1">{item.author}</p>

                  <p
                    className={
                      (item.availableCopies ?? 0) > 0
                        ? "small mb-0 text-success"
                        : "small mb-0 text-danger"
                    }
                  >
                    {(item.availableCopies ?? 0) > 0
                      ? `Còn ${item.availableCopies} bản khả dụng`
                      : "Hết sách"}
                  </p>
                </div>

                <button
                  className="btn btn-sm btn-outline-danger"
                  onClick={(e) => handleRemove(item.bookId, e)}
                >
                  <i className="bi bi-trash"></i>
                </button>
              </div>
            ))
          )}
        </div>

        {/* Pagination */}
        {wishlist.length > itemsPerPage && (
          <div className="d-flex justify-content-center align-items-center gap-2 py-2 border-top">
            <button
              className="btn btn-sm btn-outline-secondary"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              <i className="bi bi-chevron-left"></i>
            </button>

            <span className="small">
              Trang {currentPage} / {totalPages}
            </span>

            <button
              className="btn btn-sm btn-outline-secondary"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              <i className="bi bi-chevron-right"></i>
            </button>
          </div>
        )}

        {/* Footer */}
        <div className="p-3 text-center text-muted small">
          Danh sách yêu thích
        </div>
      </div>
    </>
  );
}

export default WishListSidebar;
