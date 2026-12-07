import React, { useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  Table,
  Form,
  Button,
  Badge,
  Modal,
  Spinner,
} from "react-bootstrap";
import MainLayout from "../../layouts/MainLayout";
import {
  searchReviews,
  hideReview,
  unhideReview,
  deleteReviewByLibrarian,
  getReportedReviews,
  resolveReportKeep,
  resolveReportHide,
  resolveReportDelete,
} from "../../api/librarianReviewApi";
import { showError, showSuccess, showWarning } from "../../components/Alert";

function LibrarianReview() {
  // Tab: all / reports
  const [activeTab, setActiveTab] = useState("all");

  // TAB 1 - Tat ca review
  const [allReviews, setAllReviews] = useState([]);
  const [allPage, setAllPage] = useState(0);
  const [allTotalPages, setAllTotalPages] = useState(0);
  const [loadingAll, setLoadingAll] = useState(false);

  const [filterBook, setFilterBook] = useState("");
  const [filterUser, setFilterUser] = useState("");
  const [filterRating, setFilterRating] = useState("");
  const [filterStatus, setFilterStatus] = useState("");

  // TAB 2 - Review bi bao cao
  const [reports, setReports] = useState([]);
  const [reportPage, setReportPage] = useState(0);
  const [reportTotalPages, setReportTotalPages] = useState(0);
  const [reportStatusFilter, setReportStatusFilter] = useState("pending");
  const [loadingReports, setLoadingReports] = useState(false);

  // Modal xem chi tiet review / report
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedReview, setSelectedReview] = useState(null);

  const [showReportModal, setShowReportModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);

  const [actionReason, setActionReason] = useState("");
  const [processing, setProcessing] = useState(false);

  // ================= TAB 1: ALL REVIEWS =================

  const loadAllReviews = async (page = 0) => {
    setLoadingAll(true);
    try {
      const res = await searchReviews({
        page,
        size: 10,
        bookKeyword: filterBook.trim() || undefined,
        userKeyword: filterUser.trim() || undefined,
        rating: filterRating || undefined,
        status: filterStatus || undefined,
      });

      const data = res.data;
      setAllReviews(data.content || []);
      setAllPage(data.number || 0);
      setAllTotalPages(data.totalPages || 0);
    } catch (err) {
      console.error(err);
      showError("Không thể tải danh sách review");
    } finally {
      setLoadingAll(false);
    }
  };

  useEffect(() => {
    if (activeTab === "all") {
      loadAllReviews(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab]);

  const handleAllSearch = (e) => {
    e.preventDefault();
    loadAllReviews(0);
  };

  const handleHideReview = async (review) => {
    const reason =
      window.prompt("Nhập lý do ẩn review (hiện cho chính chủ xem):") || "";
    if (!reason.trim()) {
      showWarning("Vui lòng nhập lý do ẩn review");
      return;
    }

    try {
      setProcessing(true);
      await hideReview(review.reviewId, reason.trim());
      showSuccess("Đã ẩn review");
      loadAllReviews(allPage);
    } catch (err) {
      const msg =
        err.response?.data?.message || "Không thể ẩn review, thử lại sau";
      showError(msg);
    } finally {
      setProcessing(false);
    }
  };

  const handleUnhideReview = async (review) => {
    if (!window.confirm("Hiện lại review này?")) return;
    try {
      setProcessing(true);
      await unhideReview(review.reviewId);
      showSuccess("Đã hiện lại review");
      loadAllReviews(allPage);
    } catch (err) {
      const msg =
        err.response?.data?.message || "Không thể hiện lại review, thử lại sau";
      showError(msg);
    } finally {
      setProcessing(false);
    }
  };

  const handleDeleteReview = async (review) => {
    if (
      !window.confirm(
        "Xóa mềm review này? Người dùng sẽ không nhìn thấy nữa."
      )
    )
      return;
    try {
      setProcessing(true);
      await deleteReviewByLibrarian(review.reviewId);
      showSuccess("Đã xóa review");
      loadAllReviews(allPage);
    } catch (err) {
      const msg =
        err.response?.data?.message || "Không thể xóa review, thử lại sau";
      showError(msg);
    } finally {
      setProcessing(false);
    }
  };

  // ================= TAB 2: REPORTED REVIEWS =================

  const loadReports = async (page = 0) => {
    setLoadingReports(true);
    try {
      const res = await getReportedReviews({
        page,
        size: 10,
        status: reportStatusFilter || undefined,
      });

      const data = res.data;
      setReports(data.content || []);
      setReportPage(data.number || 0);
      setReportTotalPages(data.totalPages || 0);
    } catch (err) {
      console.error(err);
      showError("Không thể tải danh sách report");
    } finally {
      setLoadingReports(false);
    }
  };

  useEffect(() => {
    if (activeTab === "reports") {
      loadReports(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, reportStatusFilter]);

  const openReportModal = (report) => {
    setSelectedReport(report);
    setSelectedReview(report.review || report); // tuy backend tra kieu nao
    setActionReason("");
    setShowReportModal(true);
  };

  const handleResolveKeep = async () => {
    if (!selectedReport) return;
    if (!window.confirm("Giữ nguyên review và đánh dấu report là sạch?"))
      return;
    try {
      setProcessing(true);
      await resolveReportKeep(selectedReport.reportId);
      showSuccess("Đã đánh dấu report là hợp lệ (review giữ nguyên)");
      setShowReportModal(false);
      loadReports(reportPage);
      loadAllReviews(allPage);
    } catch (err) {
      const msg =
        err.response?.data?.message || "Không thể xử lý report, thử lại sau";
      showError(msg);
    } finally {
      setProcessing(false);
    }
  };

  const handleResolveHide = async () => {
    if (!selectedReport) return;
    if (!actionReason.trim()) {
      showWarning("Vui lòng nhập lý do ẩn review");
      return;
    }
    if (!window.confirm("Ẩn review này và xử lý report?")) return;

    try {
      setProcessing(true);
      await resolveReportHide(selectedReport.reportId, actionReason.trim());
      showSuccess("Đã ẩn review và xử lý report");
      setShowReportModal(false);
      loadReports(reportPage);
      loadAllReviews(allPage);
    } catch (err) {
      const msg =
        err.response?.data?.message || "Không thể xử lý report, thử lại sau";
      showError(msg);
    } finally {
      setProcessing(false);
    }
  };

  const handleResolveDelete = async () => {
    if (!selectedReport) return;
    if (!actionReason.trim()) {
      showWarning("Vui lòng nhập lý do xóa review");
      return;
    }
    if (!window.confirm("Xóa review này (vi phạm nặng)?")) return;

    try {
      setProcessing(true);
      await resolveReportDelete(selectedReport.reportId, actionReason.trim());
      showSuccess("Đã xóa review và xử lý report");
      setShowReportModal(false);
      loadReports(reportPage);
      loadAllReviews(allPage);
    } catch (err) {
      const msg =
        err.response?.data?.message || "Không thể xử lý report, thử lại sau";
      showError(msg);
    } finally {
      setProcessing(false);
    }
  };

  // ================= RENDER =================

  const renderStatusBadge = (status) => {
    if (!status) return null;
    const s = status.toLowerCase();
    if (s === "visible")
      return <Badge bg="success">visible</Badge>;
    if (s === "hidden")
      return <Badge bg="warning">hidden</Badge>;
    if (s === "deleted")
      return <Badge bg="secondary">deleted</Badge>;
    return <Badge bg="dark">{status}</Badge>;
  };

  const renderReportStatusBadge = (status) => {
    if (!status) return null;
    const s = status.toLowerCase();
    if (s === "pending") return <Badge bg="warning">pending</Badge>;
    if (s === "resolved_clean")
      return <Badge bg="success">resolved_clean</Badge>;
    if (s === "resolved_hidden")
      return <Badge bg="info">resolved_hidden</Badge>;
    if (s === "resolved_deleted")
      return <Badge bg="secondary">resolved_deleted</Badge>;
    return <Badge bg="dark">{status}</Badge>;
  };

  const renderStars = (rating = 0) => {
    const list = [];
    for (let i = 1; i <= 5; i++) {
      list.push(
        <i
          key={i}
          className={`bi ${
            i <= rating ? "bi-star-fill text-warning" : "bi-star text-warning"
          }`}
        ></i>
      );
    }
    return list;
  };

  return (
    <MainLayout role="LIBRARIAN">
      <Container fluid className="py-4">
        <h3 className="fw-bold mb-4">Quản lý Review</h3>

        {/* Tabs */}
        <div className="mb-3 border-bottom">
          <Button
            variant={activeTab === "all" ? "primary" : "light"}
            className="me-2"
            onClick={() => setActiveTab("all")}
          >
            Tất cả đánh giá
          </Button>
          <Button
            variant={activeTab === "reports" ? "primary" : "light"}
            onClick={() => setActiveTab("reports")}
          >
            Review bị báo cáo
          </Button>
        </div>

        {/* TAB 1 – TAT CA REVIEW */}
        {activeTab === "all" && (
          <>
            {/* Bo loc */}
            <Form className="mb-3" onSubmit={handleAllSearch}>
              <Row className="g-2">
                <Col md={3}>
                  <Form.Control
                    placeholder="Tìm theo tên sách..."
                    value={filterBook}
                    onChange={(e) => setFilterBook(e.target.value)}
                  />
                </Col>
                <Col md={3}>
                  <Form.Control
                    placeholder="Tìm theo người dùng..."
                    value={filterUser}
                    onChange={(e) => setFilterUser(e.target.value)}
                  />
                </Col>
                <Col md={2}>
                  <Form.Select
                    value={filterRating}
                    onChange={(e) => setFilterRating(e.target.value)}
                  >
                    <option value="">Tất cả rating</option>
                    <option value="5">5 sao</option>
                    <option value="4">4 sao</option>
                    <option value="3">3 sao</option>
                    <option value="2">2 sao</option>
                    <option value="1">1 sao</option>
                  </Form.Select>
                </Col>
                <Col md={2}>
                  <Form.Select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    <option value="">Tất cả trạng thái</option>
                    <option value="VISIBLE">visible</option>
                    <option value="HIDDEN">hidden</option>
                    <option value="DELETED">deleted</option>
                  </Form.Select>
                </Col>
                <Col md={2} className="d-flex">
                  <Button type="submit" className="me-2">
                    Lọc
                  </Button>
                  <Button
                    variant="outline-secondary"
                    onClick={() => {
                      setFilterBook("");
                      setFilterUser("");
                      setFilterRating("");
                      setFilterStatus("");
                      loadAllReviews(0);
                    }}
                  >
                    Xóa lọc
                  </Button>
                </Col>
              </Row>
            </Form>

            {/* Bang review */}
            <div className="table-responsive bg-white shadow-sm rounded">
              <Table hover className="mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Sách</th>
                    <th>Reader</th>
                    <th>Rating</th>
                    <th>Nội dung</th>
                    <th>Trạng thái</th>
                    <th className="text-end">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingAll ? (
                    <tr>
                      <td colSpan={6} className="text-center py-4">
                        <Spinner animation="border" size="sm" /> Đang tải...
                      </td>
                    </tr>
                  ) : allReviews.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-3">
                        Không có review nào.
                      </td>
                    </tr>
                  ) : (
                    allReviews.map((r) => (
                      <tr key={r.reviewId}>
                        <td>{r.bookName}</td>
                        <td>{r.reviewerName}</td>
                        <td>
                          {renderStars(r.rating)}
                          <span className="ms-1">{r.rating}/5</span>
                        </td>
                        <td className="text-truncate" style={{ maxWidth: 260 }}>
                          {r.content}
                        </td>
                        <td>{renderStatusBadge(r.status)}</td>
                        <td className="text-end">
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            className="me-2"
                            onClick={() => {
                              setSelectedReview(r);
                              setShowReviewModal(true);
                            }}
                          >
                            Xem
                          </Button>

                          {r.status === "VISIBLE" && (
                            <Button
                              size="sm"
                              variant="warning"
                              className="me-2"
                              disabled={processing}
                              onClick={() => handleHideReview(r)}
                            >
                              Ẩn
                            </Button>
                          )}

                          {r.status === "HIDDEN" && (
                            <Button
                              size="sm"
                              variant="success"
                              className="me-2"
                              disabled={processing}
                              onClick={() => handleUnhideReview(r)}
                            >
                              Hiện lại
                            </Button>
                          )}

                          <Button
                            size="sm"
                            variant="danger"
                            disabled={processing}
                            onClick={() => handleDeleteReview(r)}
                          >
                            Xóa
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </div>

            {/* Pagination tab 1 */}
            {allTotalPages > 1 && (
              <div className="d-flex justify-content-center mt-3">
                <nav>
                  <ul className="pagination pagination-sm mb-0">
                    <li className={`page-item ${allPage === 0 ? "disabled" : ""}`}>
                      <button
                        className="page-link"
                        onClick={() => loadAllReviews(allPage - 1)}
                      >
                        &laquo;
                      </button>
                    </li>
                    {Array.from({ length: allTotalPages }).map((_, idx) => (
                      <li
                        key={idx}
                        className={`page-item ${
                          idx === allPage ? "active" : ""
                        }`}
                      >
                        <button
                          className="page-link"
                          onClick={() => loadAllReviews(idx)}
                        >
                          {idx + 1}
                        </button>
                      </li>
                    ))}
                    <li
                      className={`page-item ${
                        allPage === allTotalPages - 1 ? "disabled" : ""
                      }`}
                    >
                      <button
                        className="page-link"
                        onClick={() => loadAllReviews(allPage + 1)}
                      >
                        &raquo;
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            )}
          </>
        )}

        {/* TAB 2 – REVIEW BI BAO CAO */}
        {activeTab === "reports" && (
          <>
            <Row className="mb-3">
              <Col md={3}>
                <Form.Select
                  value={reportStatusFilter}
                  onChange={(e) => setReportStatusFilter(e.target.value)}
                >
                  <option value="pending">Đang chờ xử lý</option>
                  <option value="">Tất cả trạng thái</option>
                  <option value="resolved_clean">Đã xử lý - giữ</option>
                  <option value="resolved_hidden">Đã xử lý - ẩn</option>
                  <option value="resolved_deleted">Đã xử lý - xóa</option>
                </Form.Select>
              </Col>
            </Row>

            <div className="table-responsive bg-white shadow-sm rounded">
              <Table hover className="mb-0">
                <thead className="table-light">
                  <tr>
                    <th>ID</th>
                    <th>Sách</th>
                    <th>Người viết</th>
                    <th>Người báo cáo</th>
                    <th>Lý do</th>
                    <th>Ngày báo cáo</th>
                    <th>Trạng thái</th>
                    <th className="text-end">Hành động</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingReports ? (
                    <tr>
                      <td colSpan={8} className="text-center py-4">
                        <Spinner animation="border" size="sm" /> Đang tải...
                      </td>
                    </tr>
                  ) : reports.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="text-center py-3">
                        Không có report nào.
                      </td>
                    </tr>
                  ) : (
                    reports.map((rp) => (
                      <tr key={rp.reportId}>
                        <td>{rp.reportId}</td>
                        <td>{rp.bookName}</td>
                        <td>{rp.reviewerName}</td>
                        <td>{rp.reporterName}</td>
                        <td className="text-truncate" style={{ maxWidth: 220 }}>
                          {rp.reason}
                        </td>
                        <td>
                          {rp.reportedAt &&
                            new Date(rp.reportedAt).toLocaleString("vi-VN")}
                        </td>
                        <td>{renderReportStatusBadge(rp.status)}</td>
                        <td className="text-end">
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            onClick={() => openReportModal(rp)}
                          >
                            Xem chi tiết
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </Table>
            </div>

            {/* Pagination tab 2 */}
            {reportTotalPages > 1 && (
              <div className="d-flex justify-content-center mt-3">
                <nav>
                  <ul className="pagination pagination-sm mb-0">
                    <li
                      className={`page-item ${
                        reportPage === 0 ? "disabled" : ""
                      }`}
                    >
                      <button
                        className="page-link"
                        onClick={() => loadReports(reportPage - 1)}
                      >
                        &laquo;
                      </button>
                    </li>
                    {Array.from({ length: reportTotalPages }).map((_, idx) => (
                      <li
                        key={idx}
                        className={`page-item ${
                          idx === reportPage ? "active" : ""
                        }`}
                      >
                        <button
                          className="page-link"
                          onClick={() => loadReports(idx)}
                        >
                          {idx + 1}
                        </button>
                      </li>
                    ))}
                    <li
                      className={`page-item ${
                        reportPage === reportTotalPages - 1 ? "disabled" : ""
                      }`}
                    >
                      <button
                        className="page-link"
                        onClick={() => loadReports(reportPage + 1)}
                      >
                        &raquo;
                      </button>
                    </li>
                  </ul>
                </nav>
              </div>
            )}
          </>
        )}

        {/* MODAL XEM CHI TIET REVIEW (TAB 1) */}
        <Modal
          show={showReviewModal}
          onHide={() => setShowReviewModal(false)}
          centered
          size="lg"
        >
          <Modal.Header closeButton>
            <Modal.Title>Chi tiết review</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {selectedReview && (
              <>
                <p>
                  <strong>Sách:</strong> {selectedReview.bookName}
                </p>
                <p>
                  <strong>Người viết:</strong> {selectedReview.reviewerName}
                </p>
                <p>
                  <strong>Rating:</strong> {renderStars(selectedReview.rating)}{" "}
                  <span className="ms-2">{selectedReview.rating}/5</span>
                </p>
                <p>
                  <strong>Trạng thái:</strong>{" "}
                  {renderStatusBadge(selectedReview.status)}
                </p>
                {selectedReview.hiddenReason && (
                  <p>
                    <strong>Lý do ẩn:</strong> {selectedReview.hiddenReason}
                  </p>
                )}
                <p>
                  <strong>Nội dung:</strong>
                </p>
                <div className="border rounded p-2 bg-light">
                  {selectedReview.content}
                </div>
              </>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowReviewModal(false)}>
              Đóng
            </Button>
          </Modal.Footer>
        </Modal>

        {/* MODAL XU LY REPORT (TAB 2) */}
        <Modal
          show={showReportModal}
          onHide={() => setShowReportModal(false)}
          centered
          size="lg"
        >
          <Modal.Header closeButton>
            <Modal.Title>Xử lý review bị báo cáo</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {selectedReport && (
              <>
                <h6 className="mb-2">Thông tin review</h6>
                <p>
                  <strong>Sách:</strong> {selectedReport.bookName}
                </p>
                <p>
                  <strong>Người viết:</strong> {selectedReport.reviewerName}
                </p>
                <p>
                  <strong>Rating:</strong>{" "}
                  {renderStars(selectedReport.rating)}{" "}
                  <span className="ms-2">{selectedReport.rating}/5</span>
                </p>
                <p>
                  <strong>Nội dung review:</strong>
                </p>
                <div className="border rounded p-2 mb-3 bg-light">
                  {selectedReport.reviewContent || selectedReport.content}
                </div>

                <h6 className="mb-2">Thông tin báo cáo</h6>
                <p>
                  <strong>Người báo cáo:</strong> {selectedReport.reporterName}
                </p>
                <p>
                  <strong>Lý do:</strong> {selectedReport.reason}
                </p>
                <p>
                  <strong>Ngày báo cáo:</strong>{" "}
                  {selectedReport.reportedAt &&
                    new Date(selectedReport.reportedAt).toLocaleString("vi-VN")}
                </p>
                <p>
                  <strong>Trạng thái report:</strong>{" "}
                  {renderReportStatusBadge(selectedReport.status)}
                </p>

                <hr />
                <Form.Group className="mb-2">
                  <Form.Label>
                    Lý do ẩn / xóa review (nếu áp dụng)
                  </Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={actionReason}
                    onChange={(e) => setActionReason(e.target.value)}
                    placeholder="Nhập lý do khi ẩn hoặc xóa review..."
                  />
                </Form.Group>
                <p className="text-muted small mb-0">
                  - Giữ nguyên: review vẫn visible, report được đánh dấu sạch.
                  <br />
                  - Ẩn review: review bị ẩn với mọi người, chỉ chính chủ nhìn
                  thấy + lý do.
                  <br />
                  - Xóa review: dùng cho trường hợp vi phạm nặng.
                </p>
              </>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button
              variant="secondary"
              onClick={() => setShowReportModal(false)}
            >
              Đóng
            </Button>
            <Button
              variant="outline-success"
              disabled={processing || !selectedReport}
              onClick={handleResolveKeep}
            >
              Giữ nguyên
            </Button>
            <Button
              variant="warning"
              disabled={processing || !selectedReport}
              onClick={handleResolveHide}
            >
              Ẩn review
            </Button>
            <Button
              variant="danger"
              disabled={processing || !selectedReport}
              onClick={handleResolveDelete}
            >
              Xóa review
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </MainLayout>
  );
}

export default LibrarianReview;
