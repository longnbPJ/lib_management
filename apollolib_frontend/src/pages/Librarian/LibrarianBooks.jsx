import React, { useState, useEffect } from "react";
import { PencilSquare, Trash, Plus, Search, Eye } from "react-bootstrap-icons";
import axios from "axios";
import {
  showSuccess,
  showError,
  showWarning,
  showConfirm,
} from "../../components/Alert";
import api from "../../api/axios";
import { backendAssetUrl } from "../../config/endpoints";

const LibrarianBooks = () => {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [detailBook, setDetailBook] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [previewImage, setPreviewImage] = useState("");
  const [categories, setCategories] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [editBook, setEditBook] = useState({});
  const [page, setPage] = useState(0); // trang hiện tại
  const [size, setSize] = useState(10); // số sách/trang
  const [sizeCopy, setSizeCopy] = useState(3); // số bản sao/trang
  const [totalPages, setTotalPages] = useState(0);
  const [expandedRow, setExpandedRow] = useState(null);
  const [bookCopies, setBookCopies] = useState([]);
  const [showAddCopyModal, setShowAddCopyModal] = useState(false);
  const [showEditCopyModal, setShowEditCopyModal] = useState(false);
  const [copyPage, setCopyPage] = useState(0);
  const [copyTotalPages, setCopyTotalPages] = useState(0);
  const [parentCategories, setParentCategories] = useState([]);
  const [childCategories, setChildCategories] = useState({});
  const [expandedParent, setExpandedParent] = useState(null);

  const [newCopy, setNewCopy] = useState({
    copyCode: "",
    isbn: "",
    status: "available",
    bookCopyCondition: 1.0,
    price: "",
  });

  const [editCopy, setEditCopy] = useState({});
  const [selectedBookIdForCopy, setSelectedBookIdForCopy] = useState(null);

  const [newBook, setNewBook] = useState({
    bookName: "",
    author: "",
    quantity: "",
    imageFile: "",
    description: "",
    importPrice: "",
    marketPrice: "",
    categoryIds: [],
  });

  useEffect(() => {
    fetchBooks();
  }, []);

  useEffect(() => {
    fetchBooks(0, size, search);
  }, [search, size]);

  // Search + Size bản sao + Book đang expand ảnh hưởng đến danh sách bản sao
  useEffect(() => {
    if (expandedRow) {
      fetchBookCopies(expandedRow, 0, sizeCopy);
    }
  }, [search, sizeCopy, expandedRow]);
  const fetchBookCopies = async (bookId, p = 0, s = sizeCopy) => {
    try {
      const res = await api.get(
        `/bookcopys/page?bookId=${bookId}&page=${p}&size=${s}`
      );
      setBookCopies(res.data.copies);
      setCopyPage(res.data.currentPage);
      setCopyTotalPages(res.data.totalPages);
    } catch (err) {
      console.error(err);
      showError("Không thể tải danh sách bản sao!");
    }
  };

  const handleOpenAddCopyModal = (bookId) => {
    setSelectedBookIdForCopy(bookId);
    setNewCopy({
      copyCode: "",
      isbn: "",
      status: "available",
      bookCopyCondition: 1.0,
      price: "",
    });
    setShowAddCopyModal(true);
  };
  const handleEditCopy = (copy) => {
    setEditCopy({ ...copy });
    setShowEditCopyModal(true);
  };
  const handleAddCopy = async () => {
    if (!newCopy.copyCode || !newCopy.isbn) {
      showWarning("Vui lòng điền đầy đủ thông tin!");
      return;
    }
    try {
      const payload = {
        bookId: selectedBookIdForCopy,
        copyCode: newCopy.copyCode,
        isbn: newCopy.isbn,
        status: newCopy.status,
        bookCopyCondition: parseFloat(newCopy.bookCopyCondition),
      };

      await api.post("/bookcopys", payload);

      showSuccess("Thêm bản sao thành công!");
      setShowAddCopyModal(false);
      fetchBookCopies(selectedBookIdForCopy);
    } catch (err) {
      console.error(err);
      showError("Không thể thêm bản sao!");
    }
  };

  const handleUpdateCopy = async () => {
    if (editCopy.currentStatus === "lost" && editCopy.status === "available") {
      showError("Không thể chuyển từ mất sang khả dụng!");
      return;
    }

    try {
      const payload = {
        bookId: editCopy.bookId,
        copyCode: editCopy.copyCode,
        isbn: editCopy.isbn,
        status: editCopy.status,
        bookCopyCondition: parseFloat(editCopy.bookCopyCondition),
      };

      await api.put(`/bookcopys/${editCopy.bookCopyId}`, payload);

      showSuccess("Cập nhật bản sao thành công!");
      setShowEditCopyModal(false);
      fetchBookCopies(expandedRow);
    } catch (err) {
      console.error(err);

      const backendMessage =
        err.response?.data?.message || // Lấy đúng message từ AppException
        err.message ||
        "Có lỗi xảy ra!";

      showError(backendMessage);
    }
  };

  const handleDeleteCopy = async (copyId) => {
    const confirmed = await showConfirm(
      "Xác nhận xóa",
      "Bạn chắc chắn muốn xóa bản sao này?"
    );
    if (!confirmed) return;

    try {
      await api.delete(`/bookcopys/${copyId}`);
      showSuccess("Xóa bản sao thành công!");
      fetchBookCopies(expandedRow);
    } catch (err) {
      console.error(err);

      const backendMessage =
        err.response?.data?.message || // message từ AppException
        err.message ||
        "Có lỗi xảy ra!";

      showError(backendMessage);
    }
  };

  const fetchBooks = (p = 0, s = size, searchTerm = search) => {
    api
      .get("/books/page", {
        params: {
          page: p,
          size: s,
          keyword: searchTerm,
        },
      })
      .then((res) => {
        setBooks(res.data.books);
        setPage(res.data.currentPage);
        setTotalPages(res.data.totalPages);
      })
      .catch(() => showError("Lỗi khi tải dữ liệu sách!"));
  };

  useEffect(() => {
    api
      .get("/category-parent")
      .then((res) => setParentCategories(res.data))
      .catch(() => showError("Không tải được thể loại cha"));
  }, []);

  const loadChildren = async (parentId) => {
    if (childCategories[parentId]) return; // đã load rồi

    try {
      const res = await api.get(`/categories/by-parent/${parentId}`);
      setChildCategories((prev) => ({ ...prev, [parentId]: res.data }));
    } catch {
      showError("Không tải được thể loại con");
    }
  };

  const handleAddBook = async () => {
    if (
      !newBook.bookName ||
      !newBook.author ||
      !newBook.imageFile ||
      !newBook.description ||
      !newBook.importPrice ||
      !newBook.marketPrice ||
      !newBook.categoryIds.length
    ) {
      showWarning("Vui lòng điền đầy đủ thông tin!");
      return;
    }
    if (newBook.importPrice < 0 || newBook.marketPrice < 0) {
      showError("Giá nhập và giá thị trường không được nhỏ hơn 0.");
      return;
    }

    const bookData = {
      bookName: newBook.bookName,
      author: newBook.author,
      publicYear: newBook.publicYear ? parseInt(newBook.publicYear) : null,
      description: newBook.description,
      categoryIds: newBook.categoryIds.map((id) => parseInt(id)),
      importPrice: newBook.importPrice,
      marketPrice: newBook.marketPrice,
    };

    const formData = new FormData();
    formData.append(
      "book",
      new Blob([JSON.stringify(bookData)], { type: "application/json" })
    );
    formData.append("imageFile", newBook.imageFile);

    try {
      const res = await api.post("/books", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setBooks([...books, res.data]);
      showSuccess("Thêm sách thành công!");
      setShowAddModal(false);
      setNewBook({
        bookName: "",
        author: "",
        publicYear: "",
        description: "",
        importPrice: "",
        marketPrice: "",
        imageFile: null,
        categoryIds: [],
      });
      setPreviewImage("");
      setSelectedCategories([]);
    } catch (err) {
      console.error("Lỗi khi thêm sách:", err);
      const errorMsg =
        err.response?.data?.message || "Thêm sách thất bại. Vui lòng thử lại!";
      showError(errorMsg);
    }
  };

  const handleEditBook = async () => {
    try {
      // Chuẩn bị dữ liệu book
      const bookData = {
        bookId: editBook.bookId,
        bookName: editBook.bookName,
        author: editBook.author,
        publicYear: editBook.publicYear ? parseInt(editBook.publicYear) : null,
        description: editBook.description,
        importPrice: editBook.importPrice,
        marketPrice: editBook.marketPrice,
        categoryIds: editBook.categoryIds.map((id) => parseInt(id)),
      };

      // Tạo FormData
      const formData = new FormData();
      formData.append(
        "book",
        new Blob([JSON.stringify(bookData)], { type: "application/json" })
      );

      if (editBook.imageFile) {
        formData.append("imageFile", editBook.imageFile);
      }

      // Gửi request PUT
      const res = await api.put(`/books/${editBook.bookId}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      // Cập nhật books state với URL mới + cache-busting
      setBooks(
        books.map((b) =>
          b.bookId === editBook.bookId
            ? {
                ...res.data,
                image: res.data.image || null,
              }
            : b
        )
      );

      // Reset các state
      setShowEditModal(false);
      setPreviewImage("");
      setEditBook({});
      showSuccess("Cập nhật sách thành công!");
    } catch (err) {
      console.error("Lỗi khi cập nhật:", err);
      const errorMsg =
        err.response?.data?.message || "Sửa sách thất bại. Vui lòng thử lại!";
      showError(errorMsg);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = await showConfirm(
      "Xác nhận xóa",
      "Bạn có chắc chắn muốn xóa sách này?"
    );
    if (!confirmed) return;

    try {
      await api.delete(`/books/${id}`);
      showSuccess("Xóa sách thành công!");
      fetchBooks();
    } catch (err) {
      console.error("Lỗi khi xóa:", err);
      showError("Không thể xóa sách. Vui lòng thử lại!");
    }
  };

  return (
    <div style={{ marginTop: "60px" }}>
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        {/* LEFT: Title + Size Input */}
        <div className="d-flex align-items-center gap-3">
          <h2 className="m-0 fw-bold text-primary">Quản lý Sách</h2>

          <input
            type="number"
            min="1"
            max="100"
            step="1"
            className="form-control form-control-sm"
            style={{ width: "70px", textAlign: "center" }}
            value={size}
            onChange={(e) => {
              let newSize = Number(e.target.value);

              if (newSize < 1 || isNaN(newSize) || newSize > 9999) {
                newSize = 1; // luôn ép về 1
              }

              setSize(newSize);
              fetchBooks(0, newSize, search);
            }}
          />
        </div>

        {/* RIGHT: Search + Add Button */}
        <div className="d-flex align-items-center gap-3">
          {/* Search Box */}
          <div className="input-group" style={{ width: "250px" }}>
            <input
              type="text"
              className="form-control"
              placeholder="Tìm kiếm sách..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Add Button */}
          <button
            className="btn btn-primary d-flex align-items-center"
            onClick={() => setShowAddModal(true)}
          >
            <Plus className="me-2" /> Thêm sách
          </button>
        </div>
      </div>

      {/* Bảng sách */}
      <div className="card shadow-sm mt-3">
        <div className="card-body">
          <div className="table-responsive">
            <table className="table table-hover align-middle">
              <thead className="table-primary">
                <tr>
                  <th>Tên sách</th>
                  <th>Tác giả</th>
                  <th>Hình ảnh</th>
                  <th>Năm xuất bản</th>
                  <th>Giá nhập</th>
                  <th>Giá thị trường</th>
                  <th className="text-center">Hành động</th>
                </tr>
              </thead>

              <tbody>
                {books.map((book) => (
                  <React.Fragment key={book.bookId}>
                    {/* HÀNG CHÍNH */}
                    <tr
                      style={{ cursor: "pointer" }}
                      onClick={() => {
                        if (expandedRow === book.bookId) {
                          setExpandedRow(null);
                          setBookCopies([]);
                        } else {
                          setExpandedRow(book.bookId);
                          fetchBookCopies(book.bookId);
                        }
                      }}
                    >
                      <td className="fw-semibold">{book.bookName}</td>
                      <td>{book.author}</td>
                      <td>
                        <img
                          src={book.image}
                          alt="Book"
                          className="img-thumbnail"
                          style={{
                            width: "60px",
                            height: "80px",
                            objectFit: "cover",
                          }}
                        />
                      </td>
                      <td>{book.publicYear}</td>
                      <td className="fw-semibold text-danger">
                        {book.importPrice?.toLocaleString()}₫
                      </td>
                      <td className="fw-semibold text-danger">
                        {book.marketPrice?.toLocaleString()}₫
                      </td>

                      <td className="text-center">
                        <div className="d-flex justify-content-center gap-2">
                          <button
                            className="btn btn-outline-primary btn-sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDetailBook(book);
                              setShowDetailModal(true);
                            }}
                          >
                            <Eye size={18} />
                          </button>

                          <button
                            className="btn btn-outline-warning btn-sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setEditBook({
                                ...book,
                                categoryIds:
                                  book.categories?.map((c) => c.categoryId) ||
                                  [],
                                imageFile: null,
                              });
                              setPreviewImage("");
                              setShowEditModal(true);
                            }}
                          >
                            <PencilSquare size={18} />
                          </button>

                          <button
                            className="btn btn-outline-danger btn-sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(book.bookId);
                            }}
                          >
                            <Trash size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* HÀNG MỞ RỘNG (BẢN SAO) */}
                    {expandedRow === book.bookId && (
                      <tr>
                        <td colSpan="7">
                          <div className="card border-primary mt-2">
                            <div
                              className="card-body"
                              style={{
                                maxHeight: "350px",
                                overflowY: "auto",
                                paddingBottom: "10px",
                              }}
                            >
                              {/* HEADER COPY */}
                              <div className="d-flex justify-content-between align-items-center mb-3">
                                <h5 className="fw-bold text-primary m-0">
                                  Danh sách bản sao
                                </h5>

                                <div className="d-flex align-items-center gap-2">
                                  <input
                                    type="number"
                                    min="1"
                                    max="100"
                                    className="form-control form-control-sm"
                                    style={{ width: "70px" }}
                                    value={sizeCopy}
                                    onChange={(e) => {
                                      let newSize = Number(e.target.value);

                                      // Chặn hết các trường hợp sai
                                      if (
                                        newSize < 1 ||
                                        isNaN(newSize) ||
                                        newSize > 9999
                                      ) {
                                        newSize = 1;
                                      }

                                      setSizeCopy(newSize);
                                      fetchBookCopies(expandedRow, 0, newSize);
                                    }}
                                  />

                                  <button
                                    className="btn btn-sm btn-primary"
                                    onClick={() =>
                                      handleOpenAddCopyModal(book.bookId)
                                    }
                                  >
                                    <i className="bi bi-plus-circle"></i> Thêm
                                  </button>
                                </div>
                              </div>

                              {/* BẢNG COPY */}
                              {bookCopies.length === 0 ? (
                                <p className="text-muted fst-italic">
                                  Không có bản sao nào
                                </p>
                              ) : (
                                <div className="table-responsive">
                                  <table className="table table-bordered table-hover align-middle">
                                    <thead className="table-primary">
                                      <tr>
                                        <th className="text-center">
                                          Mã bản sao
                                        </th>
                                        <th className="text-center">Mã ISBN</th>
                                        <th className="text-center">
                                          Trạng thái
                                        </th>
                                        <th className="text-center">Độ mới</th>
                                        <th className="text-center">
                                          Hành động
                                        </th>
                                      </tr>
                                    </thead>

                                    <tbody>
                                      {bookCopies.map((copy) => (
                                        <tr key={copy.bookCopyId}>
                                          <td className="text-center fw-bold text-primary">
                                            {copy.copyCode}
                                          </td>
                                          <td className="text-center text-muted">
                                            {copy.isbn}
                                          </td>

                                          <td className="text-center">
                                            <span
                                              className={
                                                copy.status === "available"
                                                  ? "badge bg-success"
                                                  : copy.status === "borrowed"
                                                  ? "badge bg-warning text-dark"
                                                  : copy.status === "lost"
                                                  ? "badge bg-danger"
                                                  : "badge bg-secondary"
                                              }
                                            >
                                              {copy.status}
                                            </span>
                                          </td>

                                          <td className="text-center">
                                            <span
                                              className={
                                                copy.bookCopyCondition >= 0.9
                                                  ? "text-success fw-bold"
                                                  : copy.bookCopyCondition >=
                                                    0.7
                                                  ? "text-warning fw-bold"
                                                  : "text-danger fw-bold"
                                              }
                                            >
                                              {copy.bookCopyCondition * 100}%
                                            </span>
                                          </td>

                                          <td className="text-center">
                                            <button
                                              className="btn btn-sm btn-outline-primary me-2"
                                              onClick={() =>
                                                handleEditCopy(copy)
                                              }
                                            >
                                              <i className="bi bi-pencil-square"></i>
                                            </button>

                                            <button
                                              className="btn btn-sm btn-outline-danger"
                                              onClick={() =>
                                                handleDeleteCopy(
                                                  copy.bookCopyId
                                                )
                                              }
                                            >
                                              <i className="bi bi-trash"></i>
                                            </button>
                                          </td>
                                        </tr>
                                      ))}
                                    </tbody>
                                  </table>
                                </div>
                              )}

                              {/* PAGINATION COPY */}
                              <nav>
                                <ul className="pagination justify-content-center mt-3">
                                  {/* Prev */}
                                  <li
                                    className={`page-item ${
                                      copyPage === 0 ? "disabled" : ""
                                    }`}
                                  >
                                    <button
                                      className="page-link"
                                      onClick={() =>
                                        fetchBookCopies(
                                          expandedRow,
                                          copyPage - 1,
                                          size
                                        )
                                      }
                                    >
                                      « Trước
                                    </button>
                                  </li>

                                  {/* Page 1 */}
                                  <li
                                    className={`page-item ${
                                      copyPage === 0 ? "active" : ""
                                    }`}
                                  >
                                    <button
                                      className="page-link"
                                      onClick={() =>
                                        fetchBookCopies(expandedRow, 0, size)
                                      }
                                    >
                                      1
                                    </button>
                                  </li>

                                  {/* Dots after 1 */}
                                  {copyPage > 2 && (
                                    <li className="page-item disabled">
                                      <span className="page-link">…</span>
                                    </li>
                                  )}

                                  {/* Middle pages: page-1, page, page+1 */}
                                  {Array.from(
                                    { length: copyTotalPages },
                                    (_, i) => i
                                  )
                                    .filter(
                                      (i) =>
                                        i !== 0 &&
                                        i !== copyTotalPages - 1 &&
                                        i >= copyPage - 1 &&
                                        i <= copyPage + 1
                                    )
                                    .map((i) => (
                                      <li
                                        key={i}
                                        className={`page-item ${
                                          copyPage === i ? "active" : ""
                                        }`}
                                      >
                                        <button
                                          className="page-link"
                                          onClick={() =>
                                            fetchBookCopies(
                                              expandedRow,
                                              i,
                                              size
                                            )
                                          }
                                        >
                                          {i + 1}
                                        </button>
                                      </li>
                                    ))}

                                  {/* Dots before last */}
                                  {copyPage < copyTotalPages - 3 && (
                                    <li className="page-item disabled">
                                      <span className="page-link">…</span>
                                    </li>
                                  )}

                                  {/* Last page */}
                                  {copyTotalPages > 1 && (
                                    <li
                                      className={`page-item ${
                                        copyPage === copyTotalPages - 1
                                          ? "active"
                                          : ""
                                      }`}
                                    >
                                      <button
                                        className="page-link"
                                        onClick={() =>
                                          fetchBookCopies(
                                            expandedRow,
                                            copyTotalPages - 1,
                                            size
                                          )
                                        }
                                      >
                                        {copyTotalPages}
                                      </button>
                                    </li>
                                  )}

                                  {/* Next */}
                                  <li
                                    className={`page-item ${
                                      copyPage + 1 >= copyTotalPages
                                        ? "disabled"
                                        : ""
                                    }`}
                                  >
                                    <button
                                      className="page-link"
                                      onClick={() =>
                                        fetchBookCopies(
                                          expandedRow,
                                          copyPage + 1,
                                          size
                                        )
                                      }
                                    >
                                      Sau »
                                    </button>
                                  </li>
                                </ul>
                              </nav>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                ))}
              </tbody>
            </table>
          </div>
          {/* PAGINATION SÁCH */}
          <nav className="mt-3">
            <ul className="pagination justify-content-center">
              {/* Prev */}
              <li className={`page-item ${page === 0 ? "disabled" : ""}`}>
                <button
                  className="page-link"
                  onClick={() => fetchBooks(page - 1, size, search)}
                >
                  « Trước
                </button>
              </li>

              {/* Page 1 */}
              <li className={`page-item ${page === 0 ? "active" : ""}`}>
                <button
                  className="page-link"
                  onClick={() => fetchBooks(0, size, search)}
                >
                  1
                </button>
              </li>

              {/* Dots after page 1 */}
              {page > 2 && (
                <li className="page-item disabled">
                  <span className="page-link">…</span>
                </li>
              )}

              {/* Middle pages */}
              {Array.from({ length: totalPages }, (_, i) => i)
                .filter(
                  (i) =>
                    i !== 0 &&
                    i !== totalPages - 1 &&
                    i >= page - 1 &&
                    i <= page + 1
                )
                .map((i) => (
                  <li
                    key={i}
                    className={`page-item ${page === i ? "active" : ""}`}
                  >
                    <button
                      className="page-link"
                      onClick={() => fetchBooks(i, size, search)}
                    >
                      {i + 1}
                    </button>
                  </li>
                ))}

              {/* Dots before last */}
              {page < totalPages - 3 && (
                <li className="page-item disabled">
                  <span className="page-link">…</span>
                </li>
              )}

              {/* Last page */}
              {totalPages > 1 && (
                <li
                  className={`page-item ${
                    page === totalPages - 1 ? "active" : ""
                  }`}
                >
                  <button
                    className="page-link"
                    onClick={() => fetchBooks(totalPages - 1, size, search)}
                  >
                    {totalPages}
                  </button>
                </li>
              )}

              {/* Next */}
              <li
                className={`page-item ${
                  page + 1 >= totalPages ? "disabled" : ""
                }`}
              >
                <button
                  className="page-link"
                  onClick={() => fetchBooks(page + 1, size, search)}
                >
                  Sau »
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      {/* Modal thêm sách */}
      {showAddModal && (
        <>
          {/* BACKDROP */}
          <div className="modal-backdrop fade show"></div>

          <div
            className="modal fade show d-block"
            tabIndex="-1"
            role="dialog"
            style={{ background: "rgba(0,0,0,0.5)" }}
          >
            <div className="modal-dialog modal-lg modal-dialog-centered">
              <div className="modal-content">
                {/* HEADER */}
                <div className="modal-header bg-primary text-white">
                  <h5 className="modal-title">Thêm sách mới</h5>
                  <button
                    type="button"
                    className="btn-close btn-close-white"
                    onClick={() => setShowAddModal(false)}
                  ></button>
                </div>

                {/* BODY */}
                <div className="modal-body">
                  <div className="row g-3">
                    {/* Tên sách */}
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        Tên sách <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Nhập tên sách"
                        value={newBook.bookName}
                        onChange={(e) =>
                          setNewBook({ ...newBook, bookName: e.target.value })
                        }
                      />
                    </div>

                    {/* Tác giả */}
                    <div className="col-md-6">
                      <label className="form-label fw-semibold">
                        Tác giả <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Nhập tên tác giả"
                        value={newBook.author}
                        onChange={(e) =>
                          setNewBook({ ...newBook, author: e.target.value })
                        }
                      />
                    </div>

                    {/* Năm xuất bản */}
                    <div className="col-md-4">
                      <label className="form-label fw-semibold">
                        Năm xuất bản <span className="text-danger">*</span>
                      </label>
                      <select
                        className="form-select"
                        value={newBook.publicYear || ""}
                        onChange={(e) =>
                          setNewBook({
                            ...newBook,
                            publicYear: e.target.value,
                          })
                        }
                      >
                        <option value="">-- Chọn năm --</option>
                        {Array.from(
                          { length: new Date().getFullYear() - 1899 },
                          (_, i) => {
                            const year = new Date().getFullYear() - i;
                            return (
                              <option key={year} value={year}>
                                {year}
                              </option>
                            );
                          }
                        )}
                      </select>
                    </div>

                    <div className="col-md-4">
                      <label className="form-label fw-semibold">
                        Giá nhập (₫) <span className="text-danger">*</span>
                      </label>

                      <input
                        type="text"
                        className="form-control"
                        placeholder="Nhập giá nhập"
                        value={newBook.importPrice ?? ""}
                        onChange={(e) => {
                          let v = e.target.value;
                          v = v.replace(/[^0-9,]/g, "");
                          const parts = v.split(",");
                          if (parts.length > 2) v = parts[0] + "," + parts[1];
                          setNewBook({ ...newBook, importPrice: v });
                        }}
                      />
                    </div>
                    <div className="col-md-4">
                      <label className="form-label fw-semibold">
                        Giá thị trường (₫){" "}
                        <span className="text-danger">*</span>
                      </label>

                      <input
                        type="text"
                        className="form-control"
                        placeholder="Nhập giá thị trường"
                        value={newBook.marketPrice ?? ""}
                        onChange={(e) => {
                          let v = e.target.value;
                          v = v.replace(/[^0-9,]/g, "");
                          const parts = v.split(",");
                          if (parts.length > 2) v = parts[0] + "," + parts[1];
                          setNewBook({ ...newBook, marketPrice: v });
                        }}
                      />
                    </div>

                    {/* Mô tả */}
                    <div className="col-12">
                      <label className="form-label fw-semibold">
                        Mô tả <span className="text-danger">*</span>
                      </label>
                      <textarea
                        className="form-control"
                        rows="3"
                        placeholder="Nhập mô tả sách"
                        value={newBook.description}
                        onChange={(e) =>
                          setNewBook({
                            ...newBook,
                            description: e.target.value,
                          })
                        }
                      ></textarea>
                    </div>

                    {/* Accordion Thể loại */}
                    <div className="col-12">
                      <label className="form-label fw-semibold">
                        Thể loại <span className="text-danger">*</span>
                      </label>

                      <div
                        className="accordion"
                        id="categoryAccordion"
                        style={{ maxHeight: "220px", overflowY: "auto" }}
                      >
                        {parentCategories.map((parent) => (
                          <div className="accordion-item" key={parent.parentId}>
                            <h2 className="accordion-header">
                              <button
                                className="accordion-button collapsed"
                                type="button"
                                data-bs-toggle="collapse"
                                data-bs-target={`#cat-${parent.parentId}`}
                                onClick={() => loadChildren(parent.parentId)}
                              >
                                {parent.parentName}
                              </button>
                            </h2>

                            <div
                              id={`cat-${parent.parentId}`}
                              className="accordion-collapse collapse"
                              data-bs-parent="#categoryAccordion"
                            >
                              <div className="accordion-body">
                                {(childCategories[parent.parentId] || [])
                                  .length === 0 && (
                                  <p className="text-muted fst-italic">
                                    Không có thể loại con
                                  </p>
                                )}

                                {(childCategories[parent.parentId] || []).map(
                                  (child) => (
                                    <div
                                      className="form-check"
                                      key={child.categoryId}
                                    >
                                      <input
                                        type="checkbox"
                                        className="form-check-input"
                                        checked={newBook.categoryIds.includes(
                                          child.categoryId
                                        )}
                                        onChange={(e) => {
                                          const updated = e.target.checked
                                            ? [
                                                ...newBook.categoryIds,
                                                child.categoryId,
                                              ]
                                            : newBook.categoryIds.filter(
                                                (id) => id !== child.categoryId
                                              );
                                          setNewBook({
                                            ...newBook,
                                            categoryIds: updated,
                                          });
                                        }}
                                      />
                                      <label className="form-check-label">
                                        {child.categoryName}
                                      </label>
                                    </div>
                                  )
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Upload ảnh */}
                    <div className="col-12">
                      <label className="form-label fw-semibold">
                        Ảnh bìa <span className="text-danger">*</span>
                      </label>

                      <input
                        type="file"
                        accept="image/*"
                        className="form-control"
                        onChange={(e) => {
                          const file = e.target.files[0];
                          if (file) {
                            setNewBook({ ...newBook, imageFile: file });
                            const reader = new FileReader();
                            reader.onload = (ev) =>
                              setPreviewImage(ev.target.result);
                            reader.readAsDataURL(file);
                          }
                        }}
                      />

                      {previewImage && (
                        <img
                          src={previewImage}
                          alt="Preview"
                          className="img-thumbnail mt-2"
                          style={{ width: "150px" }}
                        />
                      )}
                    </div>
                  </div>
                </div>

                {/* FOOTER */}
                <div className="modal-footer">
                  <button
                    className="btn btn-secondary"
                    onClick={() => setShowAddModal(false)}
                  >
                    Hủy
                  </button>

                  <button className="btn btn-primary" onClick={handleAddBook}>
                    Lưu
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
      {/* Modal sửa */}
      {showEditModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ background: "rgba(0,0,0,0.4)" }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content shadow-lg">
              <div className="modal-header">
                <h5 className="modal-title fw-bold">Chỉnh sửa sách</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowEditModal(false)}
                ></button>
              </div>

              <div className="modal-body">
                <div className="row g-3">
                  {/* Tên sách */}
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Tên sách</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editBook.bookName || ""}
                      onChange={(e) =>
                        setEditBook({ ...editBook, bookName: e.target.value })
                      }
                    />
                  </div>

                  {/* Tác giả */}
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">Tác giả</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editBook.author || ""}
                      onChange={(e) =>
                        setEditBook({ ...editBook, author: e.target.value })
                      }
                    />
                  </div>

                  {/* Năm xuất bản */}
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">
                      Năm xuất bản <span className="text-danger">*</span>
                    </label>
                    <select
                      className="form-select"
                      value={editBook.publicYear || ""}
                      onChange={(e) =>
                        setEditBook({
                          ...editBook,
                          publicYear: e.target.value,
                        })
                      }
                    >
                      <option value="">-- Chọn năm --</option>
                      {Array.from(
                        { length: new Date().getFullYear() - 1899 },
                        (_, i) => {
                          const year = new Date().getFullYear() - i;
                          return (
                            <option key={year} value={year}>
                              {year}
                            </option>
                          );
                        }
                      )}
                    </select>
                  </div>

                  {/* Giá cơ bản */}
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">
                      Giá cơ bản (₫) <span className="text-danger">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      value={editBook.importPrice || ""}
                      onChange={(e) =>
                        setEditBook({
                          ...editBook,
                          importPrice: e.target.value,
                        })
                      }
                    />
                  </div>

                  {/* Giá thị trường */}
                  <div className="col-md-6">
                    <label className="form-label fw-semibold">
                      Giá thị trường (₫) <span className="text-danger">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      className="form-control"
                      value={editBook.marketPrice || ""}
                      onChange={(e) =>
                        setEditBook({
                          ...editBook,
                          marketPrice: e.target.value,
                        })
                      }
                    />
                  </div>

                  {/* Mô tả */}
                  <div className="col-12">
                    <label className="form-label fw-semibold">Mô tả</label>
                    <textarea
                      className="form-control"
                      rows={3}
                      value={editBook.description || ""}
                      onChange={(e) =>
                        setEditBook({
                          ...editBook,
                          description: e.target.value,
                        })
                      }
                    />
                  </div>

                  {/* Thể loại */}
                  <div className="col-12">
                    <label className="form-label fw-semibold">Thể loại</label>

                    <div
                      className="accordion"
                      id="editCategoryAccordion"
                      style={{ maxHeight: "250px", overflowY: "auto" }}
                    >
                      {parentCategories.map((parent) => (
                        <div className="accordion-item" key={parent.parentId}>
                          <h2 className="accordion-header">
                            <button
                              className="accordion-button collapsed"
                              type="button"
                              data-bs-toggle="collapse"
                              data-bs-target={`#edit-collapse-${parent.parentId}`}
                              onClick={() => loadChildren(parent.parentId)}
                            >
                              {parent.parentName}
                            </button>
                          </h2>

                          <div
                            id={`edit-collapse-${parent.parentId}`}
                            className="accordion-collapse collapse"
                            data-bs-parent="#editCategoryAccordion"
                          >
                            <div className="accordion-body">
                              {(childCategories[parent.parentId] || [])
                                .length === 0 ? (
                                <p className="text-muted fst-italic small">
                                  Không có thể loại con
                                </p>
                              ) : (
                                childCategories[parent.parentId].map(
                                  (child) => (
                                    <div
                                      className="form-check"
                                      key={child.categoryId}
                                    >
                                      <input
                                        type="checkbox"
                                        className="form-check-input"
                                        checked={editBook.categoryIds.includes(
                                          child.categoryId
                                        )}
                                        onChange={(e) => {
                                          const value = child.categoryId;
                                          let updated = [
                                            ...editBook.categoryIds,
                                          ];
                                          if (e.target.checked)
                                            updated.push(value);
                                          else
                                            updated = updated.filter(
                                              (id) => id !== value
                                            );
                                          setEditBook({
                                            ...editBook,
                                            categoryIds: updated,
                                          });
                                        }}
                                      />
                                      <label className="form-check-label">
                                        {child.categoryName}
                                      </label>
                                    </div>
                                  )
                                )
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Upload ảnh */}
                  <div className="col-12">
                    <label className="form-label fw-semibold">
                      Chọn ảnh (nếu muốn thay)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      className="form-control"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) {
                          setEditBook({ ...editBook, imageFile: file });
                          setPreviewImage(URL.createObjectURL(file));
                        }
                      }}
                    />

                    {(previewImage || editBook.image) && (
                      <img
                        src={previewImage || editBook.image}
                        alt="Preview"
                        className="img-thumbnail mt-2"
                        style={{ maxWidth: "150px" }}
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowEditModal(false)}
                >
                  Hủy
                </button>
                <button className="btn btn-primary" onClick={handleEditBook}>
                  Cập nhật
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal chi tiết */}
      {showDetailModal && detailBook && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ background: "rgba(0,0,0,0.4)" }}
        >
          <div className="modal-dialog modal-lg modal-dialog-centered">
            <div className="modal-content shadow-lg">
              {/* HEADER */}
              <div className="modal-header">
                <h5 className="modal-title"> Chi tiết sách</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowDetailModal(false)}
                ></button>
              </div>

              {/* BODY */}
              <div className="modal-body">
                <div className="row g-3">
                  {/* IMAGE */}
                  <div className="col-md-4 text-center">
                    {detailBook.image && (
                      <img
                        src={
                          detailBook.image?.startsWith("http")
                            ? detailBook.image
                            : backendAssetUrl(detailBook.image)
                        }
                        alt="Book"
                        className="img-fluid rounded border"
                        onError={(e) => (e.target.style.display = "none")}
                      />
                    )}
                  </div>

                  {/* INFO */}
                  <div className="col-md-8">
                    <p className="mb-1">
                      <strong>Tên sách:</strong> {detailBook.bookName}
                    </p>

                    <p className="mb-1">
                      <strong>Tác giả:</strong> {detailBook.author}
                    </p>

                    <p className="mb-1">
                      <strong>Năm xuất bản:</strong> {detailBook.publicYear}
                    </p>

                    <p className="mb-1">
                      <strong>Mô tả:</strong>
                      <br />
                      <span>{detailBook.description}</span>
                    </p>

                    <p className="mb-1">
                      <strong>Thể loại:</strong>
                    </p>

                    {detailBook.categories?.length ? (
                      <ul className="mt-1">
                        {detailBook.categories.map((c) => (
                          <li key={c.categoryId}>{c.categoryName}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="fst-italic">Không có thể loại</p>
                    )}
                  </div>
                </div>
              </div>

              {/* FOOTER */}
              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowDetailModal(false)}
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAddCopyModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ background: "rgba(0,0,0,0.4)" }}
        >
          <div className="modal-dialog modal-md modal-dialog-centered">
            <div className="modal-content shadow">
              {/* HEADER */}
              <div className="modal-header">
                <h5 className="modal-title">Thêm bản sao</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowAddCopyModal(false)}
                ></button>
              </div>

              {/* BODY */}
              <div className="modal-body">
                <div className="row g-3">
                  {/* Copy Code */}
                  <div className="col-12">
                    <label className="form-label">Mã bản sao</label>
                    <input
                      type="text"
                      className="form-control"
                      value={newCopy.copyCode}
                      onChange={(e) =>
                        setNewCopy({ ...newCopy, copyCode: e.target.value })
                      }
                    />
                  </div>

                  {/* ISBN */}
                  <div className="col-12">
                    <label className="form-label">Mã ISBN</label>
                    <input
                      type="text"
                      className="form-control"
                      value={newCopy.isbn}
                      onChange={(e) =>
                        setNewCopy({ ...newCopy, isbn: e.target.value })
                      }
                    />
                  </div>

                  {/* STATUS */}
                  <div className="col-12">
                    <label className="form-label">Trạng thái</label>
                    <select
                      className="form-select"
                      value={newCopy.status}
                      onChange={(e) =>
                        setNewCopy({ ...newCopy, status: e.target.value })
                      }
                    >
                      <option value="available">available</option>
                    </select>
                  </div>

                  {/* CONDITION */}
                  <div className="col-12">
                    <label className="form-label">Độ mới (%)</label>
                    <select
                      className="form-select"
                      value={newCopy.bookCopyCondition * 100}
                      onChange={(e) =>
                        setNewCopy({
                          ...newCopy,
                          bookCopyCondition: Number(e.target.value) / 100,
                        })
                      }
                    >
                      {[50, 60, 70, 80, 90, 100].map((percent) => (
                        <option key={percent} value={percent}>
                          {percent}%
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* FOOTER */}
              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowAddCopyModal(false)}
                >
                  Hủy
                </button>
                <button className="btn btn-primary" onClick={handleAddCopy}>
                  Lưu
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showEditCopyModal && (
        <div
          className="modal d-block"
          tabIndex="-1"
          style={{ background: "rgba(0,0,0,0.4)" }}
        >
          <div className="modal-dialog modal-md modal-dialog-centered">
            <div className="modal-content shadow">
              {/* HEADER */}
              <div className="modal-header">
                <h5 className="modal-title">Sửa bản sao</h5>
                <button
                  type="button"
                  className="btn-close"
                  onClick={() => setShowEditCopyModal(false)}
                ></button>
              </div>

              {/* BODY */}
              <div className="modal-body">
                <div className="row g-3">
                  <div className="col-12">
                    <label className="form-label">Mã bản sao</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editCopy.copyCode}
                      onChange={(e) =>
                        setEditCopy({ ...editCopy, copyCode: e.target.value })
                      }
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label">Mã ISBN</label>
                    <input
                      type="text"
                      className="form-control"
                      value={editCopy.isbn}
                      onChange={(e) =>
                        setEditCopy({ ...editCopy, isbn: e.target.value })
                      }
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label">Trạng thái</label>
                    <select
                      className="form-select"
                      value={editCopy.status}
                      onChange={(e) =>
                        setEditCopy({ ...editCopy, status: e.target.value })
                      }
                    >
                      <option value="available">available</option>
                      <option value="lost">lost</option>
                    </select>
                  </div>

                  <div className="col-12">
                    <label className="form-label">Độ mới (%)</label>
                    <select
                      className="form-select"
                      value={editCopy.bookCopyCondition * 100}
                      onChange={(e) =>
                        setEditCopy({
                          ...editCopy,
                          bookCopyCondition: Number(e.target.value) / 100,
                        })
                      }
                    >
                      {[50, 60, 70, 80, 90, 100].map((percent) => (
                        <option key={percent} value={percent}>
                          {percent}%
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* FOOTER */}
              <div className="modal-footer">
                <button
                  className="btn btn-secondary"
                  onClick={() => setShowEditCopyModal(false)}
                >
                  Hủy
                </button>
                <button className="btn btn-primary" onClick={handleUpdateCopy}>
                  Cập nhật
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LibrarianBooks;
