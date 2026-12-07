import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { showError } from "../../components/Alert";
import { Modal, Button, Table } from "react-bootstrap";

const PAGE_SIZE = 10; // số thông báo mỗi trang

function NotificationHistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState(null);

  // Search trong modal chi tiết
  const [searchName, setSearchName] = useState("");

  // Search list lịch sử (tách từng ô)
  const [searchTitle, setSearchTitle] = useState("");
  const [searchContent, setSearchContent] = useState("");
  const [searchGroup, setSearchGroup] = useState(""); // all / reader / librarian / custom / ""

  // Phân trang
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        showError("Bạn cần đăng nhập để xem lịch sử thông báo.");
        setLoading(false);
        return;
      }

      const res = await api.get("/notifications/history", {
        headers: { Authorization: `Bearer ${token}` },
      });

      // SẮP XẾP: thông báo mới nhất lên đầu
      const sorted = (res.data.result || []).sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );

      setHistory(sorted);
      setCurrentPage(1); // reset về trang 1 mỗi lần reload
    } catch (err) {
      if (err.response?.status === 403) {
        showError("Bạn không có quyền truy cập hoặc phiên đã hết hạn.");
      } else {
        showError("Không thể tải lịch sử thông báo!");
      }
    } finally {
      setLoading(false);
    }
  };

  const loadDetail = async (id) => {
    try {
      const res = await api.get(`/notifications/${id}`);
      setSelectedDetail(res.data.result);
      setSearchName(""); // reset search mỗi lần mở modal
      setShowModal(true);
    } catch (err) {
      showError("Không thể tải chi tiết thông báo!");
    }
  };

  const filteredRecipients =
    selectedDetail?.recipients?.filter((r) => {
      // Lấy role từ đúng vị trí BE trả về
      const roleName = r.role?.roleName?.toLowerCase() || "";

      // Loại admin hoàn toàn
      const notAdmin = roleName !== "admin";

      // Search theo prefix
      const name = r.fullName.trim().toLowerCase();
      const key = searchName.trim().toLowerCase();
      const matchPrefix = key === "" ? true : name.startsWith(key);

      return notAdmin && matchPrefix;
    }) || [];

  // ========== FILTER LỊCH SỬ THEO TỪNG Ô SEARCH ==========

  const titleKey = searchTitle.trim().toLowerCase();
  const contentKey = searchContent.trim().toLowerCase();
  const groupKey = searchGroup.trim().toLowerCase(); // giá trị select

  const filteredHistory = history.filter((item) => {
    const title = item.title?.toLowerCase() || "";
    const content = item.content?.toLowerCase() || "";
    const targetGroup = item.targetGroup?.toLowerCase() || "";

    // filter tiêu đề: phải match từ đầu
    if (titleKey && !title.startsWith(titleKey)) {
      return false;
    }

    // filter nội dung: phải match từ đầu
    if (contentKey && !content.startsWith(contentKey)) {
      return false;
    }

    // filter nhóm (nếu chọn) – GIỮ NGUYÊN LOGIC SELECT
    if (groupKey && targetGroup !== groupKey) {
      return false;
    }

    return true;
  });

  // Đảm bảo currentPage không vượt quá totalPages khi filter thay đổi
  useEffect(() => {
    const totalPages =
      filteredHistory.length === 0
        ? 1
        : Math.ceil(filteredHistory.length / PAGE_SIZE);

    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredHistory.length, currentPage]);

  // TÍNH TOÁN PHÂN TRANG SAU KHI FILTER
  const totalCount = filteredHistory.length;
  const totalPages =
    totalCount === 0 ? 1 : Math.ceil(totalCount / PAGE_SIZE);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedHistory = filteredHistory.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  return (
    <div className="librarian-layout">
      <div className="librarian-content">
        <div className="header-section">
          <h2 className="page-title mb-3">Lịch sử thông báo đã gửi</h2>
        </div>

        {/* Dòng filter nhiều ô */}
        <div
          className="d-flex flex-wrap gap-3 mb-3"
          style={{ rowGap: "12px" }}
        >
          {/* Ô search tiêu đề */}
          <div style={{ minWidth: "230px", flex: "1 1 230px" }}>
            <label className="form-label mb-1">Tiêu đề</label>
            <input
              type="text"
              className="form-control"
              placeholder="Tìm theo tiêu đề..."
              value={searchTitle}
              onChange={(e) => {
                setSearchTitle(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          {/* Ô chọn nhóm – GIỮ NGUYÊN như cũ nhưng chuyển lên thứ 2 */}
          <div style={{ minWidth: "200px", flex: "0 0 200px" }}>
            <label className="form-label mb-1">Nhóm gửi</label>
            <select
              className="form-select"
              value={searchGroup}
              onChange={(e) => {
                setSearchGroup(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="">Tất cả</option>
              <option value="all">All</option>
              <option value="reader">Reader</option>
              <option value="librarian">Librarian</option>
              <option value="custom">Custom</option>
            </select>
          </div>

          {/* Ô search nội dung – thứ 3 */}
          <div style={{ minWidth: "260px", flex: "2 1 260px" }}>
            <label className="form-label mb-1">Nội dung</label>
            <input
              type="text"
              className="form-control"
              placeholder="Tìm theo nội dung..."
              value={searchContent}
              onChange={(e) => {
                setSearchContent(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>
        </div>

        <div className="table-container">
          {loading && <p>Đang tải...</p>}

          {!loading && history.length === 0 && (
            <p className="text-muted fst-italic">
              Chưa có thông báo nào được gửi.
            </p>
          )}

          {!loading && history.length > 0 && (
            <>
              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead className="table-danger">
                    <tr>
                      <th style={{ width: "5%" }}>#</th>
                      <th style={{ width: "20%" }}>Tiêu đề</th>
                      <th style={{ width: "10%" }}>Nhóm</th>
                      <th style={{ width: "35%" }}>Nội dung</th>
                      <th style={{ width: "15%" }}>Ngày gửi</th>
                      <th style={{ width: "10%" }}></th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedHistory.map((item, index) => (
                      <tr key={item.notificationId}>
                        {/* STT theo toàn bộ list, không chỉ theo trang */}
                        <td>{startIndex + index + 1}</td>

                        {/* Tiêu đề */}
                        <td
                          className="fw-semibold text-truncate"
                          style={{ maxWidth: "200px" }}
                        >
                          {item.title}
                        </td>

                        {/* Nhóm gửi – cột 2 */}
                        <td>
                          <span className="badge bg-secondary text-uppercase">
                            {item.targetGroup}
                          </span>
                        </td>

                        {/* Nội dung – cột 3 */}
                        <td
                          className="text-truncate"
                          style={{ maxWidth: "300px" }}
                        >
                          {item.content}
                        </td>

                        {/* Ngày gửi – cột 4 */}
                        <td>
                          {item.createdAt?.replace("T", " ").slice(0, 16)}
                        </td>

                        {/* Nút chi tiết */}
                        <td>
                          <button
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => loadDetail(item.notificationId)}
                          >
                            Xem chi tiết
                          </button>
                        </td>
                      </tr>
                    ))}

                    {/* Không có kết quả sau khi filter */}
                    {!loading && totalCount === 0 && (
                      <tr>
                        <td colSpan="6" className="text-center text-muted">
                          Không tìm thấy thông báo phù hợp.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* PHÂN TRANG */}
              {totalPages > 1 && (
                <div className="d-flex justify-content-between align-items-center mt-3">
                  <button
                    className="btn btn-outline-secondary btn-sm"
                    disabled={currentPage === 1}
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(1, prev - 1))
                    }
                  >
                    ← Trang trước
                  </button>

                  <span className="text-muted">
                    Trang {currentPage} / {totalPages} (Tổng {totalCount}{" "}
                    thông báo)
                  </span>

                  <button
                    className="btn btn-outline-secondary btn-sm"
                    disabled={currentPage === totalPages}
                    onClick={() =>
                      setCurrentPage((prev) =>
                        Math.min(totalPages, prev + 1)
                      )
                    }
                  >
                    Trang sau →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Modal chi tiết */}
      <Modal
        show={showModal}
        onHide={() => setShowModal(false)}
        size="lg"
        centered
        dialogClassName="custom-modal"
      >
        <Modal.Header closeButton className="custom-modal-header">
          <Modal.Title className="fw-bold fs-4">
            Chi tiết thông báo
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="px-4 pb-4">
          {selectedDetail && (
            <>
              {/* CARD THÔNG TIN */}
              <div className="notification-card mb-4 shadow-sm">
                <h5 className="fw-bold mb-2">{selectedDetail.title}</h5>
                <p className="text-secondary mb-2">
                  {selectedDetail.content}
                </p>
                <p className="text-muted small mb-0">
                  <strong>Ngày gửi:</strong>{" "}
                  {selectedDetail.createdAt
                    ?.replace("T", " ")
                    .slice(0, 16)}
                </p>
              </div>

              <h6 className="fw-bold mb-3">Danh sách người nhận</h6>

              {/* SEARCH TRONG MODAL */}
              <input
                type="text"
                className="form-control search-box mb-3"
                placeholder="Tìm theo tên người nhận..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />

              {/* TABLE SCROLL */}
              <div className="recipient-table-wrapper">
                <Table hover className="mb-0">
                  <thead
                    style={{
                      position: "sticky",
                      top: 0,
                      background: "#fff",
                      zIndex: 10,
                    }}
                  >
                    <tr>
                      <th style={{ width: "40%" }}>Tên</th>
                      <th style={{ width: "20%" }}>Đã đọc</th>
                      <th style={{ width: "40%" }}>Thời gian đọc</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredRecipients.map((recipient) => (
                      <tr key={recipient.accountId}>
                        <td>{recipient.fullName}</td>
                        <td>
                          {recipient.isRead ? (
                            <span className="text-success fw-semibold">
                              Có
                            </span>
                          ) : (
                            <span className="text-danger fw-semibold">
                              Không
                            </span>
                          )}
                        </td>
                        <td>
                          {recipient.readAt
                            ? recipient.readAt
                                .replace("T", " ")
                                .slice(0, 16)
                            : "Chưa đọc"}
                        </td>
                      </tr>
                    ))}

                    {filteredRecipients.length === 0 && (
                      <tr>
                        <td
                          colSpan="3"
                          className="text-center text-muted py-3"
                        >
                          Không tìm thấy người phù hợp.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </Table>
              </div>
            </>
          )}
        </Modal.Body>

        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Đóng
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}

export default NotificationHistoryPage;
