import React, { useEffect, useState } from "react";
import {
  Container,
  Table,
  Spinner,
  Alert,
  Button,
  Pagination,
  Form,
  Row,
  Col,
  Modal,
  Card,
  Badge,
} from "react-bootstrap";
import api from "../../api/axios";
import { showError, showSuccess } from "../../components/Alert";
import {
  TfiAngleDoubleUp,
  TfiAngleDoubleDown,
  TfiReload,
} from "react-icons/tfi";

// bỏ import css ngoài
// import "../../styles/Admin.css";

function CreateSettingModal({ show, onHide, onCreated }) {
  const [form, setForm] = useState({
    baseFee: "",
    basePeriodDays: "",
    extraFeePerDay: "",
    returnDeadline: "",
    effectiveDate: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!show) {
      setForm({
        baseFee: "",
        basePeriodDays: "",
        extraFeePerDay: "",
        returnDeadline: "",
        effectiveDate: "",
      });
      setErrors({});
    }
  }, [show]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.baseFee || Number(form.baseFee) < 0) {
      newErrors.baseFee = "Phí cơ bản phải >= 0";
    }
    if (!form.basePeriodDays || Number(form.basePeriodDays) <= 0) {
      newErrors.basePeriodDays = "Số ngày phải > 0";
    }
    if (!form.extraFeePerDay || Number(form.extraFeePerDay) < 0) {
      newErrors.extraFeePerDay = "Phí phụ phải >= 0";
    }
    if (!form.returnDeadline || Number(form.returnDeadline) <= 0) {
      newErrors.returnDeadline = "Hạn trả phải > 0";
    }
    if (form.effectiveDate) {
      const picked = new Date(form.effectiveDate);
      if (picked < new Date()) {
        newErrors.effectiveDate = "Không được chọn thời gian quá khứ";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setSubmitting(true);
      const payload = {
        baseFee: Number(form.baseFee),
        basePeriodDays: Number(form.basePeriodDays),
        extraFeePerDay: Number(form.extraFeePerDay),
        returnDeadline: Number(form.returnDeadline),
        effectiveDate: form.effectiveDate
          ? form.effectiveDate + ":00"
          : null,
      };

      await api.post("/settings", payload);
      showSuccess("Tạo cấu hình thành công!");
      onCreated();
      onHide();
    } catch (err) {
      showError(err?.response?.data?.message || "Có lỗi xảy ra");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      show={show}
      onHide={onHide}
      backdrop="static"
      size="lg"
      className="admin-modal"
    >
      <Modal.Header closeButton>
        <Modal.Title>Tạo cấu hình mới</Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Form>
          <Row className="g-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>
                  Phí cơ bản (VND) <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="number"
                  step="1000"
                  value={form.baseFee}
                  onChange={(e) => handleChange("baseFee", e.target.value)}
                  isInvalid={!!errors.baseFee}
                  className="placeholder-light"
                  placeholder="10000"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.baseFee}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group>
                <Form.Label>
                  Số ngày mượn cơ bản <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="number"
                  value={form.basePeriodDays}
                  onChange={(e) =>
                    handleChange("basePeriodDays", e.target.value)
                  }
                  isInvalid={!!errors.basePeriodDays}
                  className="placeholder-light"
                  placeholder="7"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.basePeriodDays}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group>
                <Form.Label>
                  Phí phạt quá hạn/ngày (VND){" "}
                  <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="number"
                  step="1000"
                  value={form.extraFeePerDay}
                  onChange={(e) =>
                    handleChange("extraFeePerDay", e.target.value)
                  }
                  isInvalid={!!errors.extraFeePerDay}
                  className="placeholder-light"
                  placeholder="2000"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.extraFeePerDay}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group>
                <Form.Label>
                  Hạn trả sách (ngày) <span className="text-danger">*</span>
                </Form.Label>
                <Form.Control
                  type="number"
                  value={form.returnDeadline}
                  onChange={(e) =>
                    handleChange("returnDeadline", e.target.value)
                  }
                  isInvalid={!!errors.returnDeadline}
                  className="placeholder-light"
                  placeholder="14"
                />
                <Form.Control.Feedback type="invalid">
                  {errors.returnDeadline}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={12}>
              <Form.Group>
                <Form.Label>Thời gian áp dụng (tùy chọn)</Form.Label>
                <Form.Control
                  type="datetime-local"
                  value={form.effectiveDate}
                  onChange={(e) =>
                    handleChange("effectiveDate", e.target.value)
                  }
                  isInvalid={!!errors.effectiveDate}
                />
                <Form.Text className="text-muted">
                  Để trống = áp dụng ngay lập tức
                </Form.Text>
                <Form.Control.Feedback type="invalid">
                  {errors.effectiveDate}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>
        </Form>
      </Modal.Body>

      <Modal.Footer>
        <Button variant="secondary" onClick={onHide} disabled={submitting}>
          Hủy
        </Button>
        <Button variant="primary" onClick={handleSubmit} disabled={submitting}>
          {submitting ? "Đang tạo..." : "Tạo cấu hình"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}

function SettingList() {
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [page, setPage] = useState(0);
  const [size, setSize] = useState(10);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [sortColumns, setSortColumns] = useState([
    { column: "effectiveDate", direction: "desc" },
  ]);

  const [showCreate, setShowCreate] = useState(false);

  const fetchSettings = async () => {
    try {
      setLoading(true);

      const sortParam = JSON.stringify(
        sortColumns.map((s) => ({ field: s.column, dir: s.direction }))
      );

      const res = await api.get("/settings", {
        params: { page, size, sort: sortParam },
      });

      if (res.data?.code === 1000) {
        const pageData = res.data.result;
        setSettings(pageData.content || []);
        setTotalPages(pageData.totalPages || 0);
        setTotalElements(pageData.totalElements || 0);
      }
    } catch (err) {
      showError(err?.response?.data?.message || "Lỗi khi tải dữ liệu");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, [page, size, sortColumns]);

  const handleSort = (column) => {
    setPage(0);
    setSortColumns((prev) => {
      const existing = prev.find((s) => s.column === column);
      if (existing) {
        return prev.map((s) =>
          s.column === column
            ? {
              ...s,
              direction: s.direction === "asc" ? "desc" : "asc",
            }
            : s
        );
      }
      return [...prev, { column, direction: "asc" }];
    });
  };

  const renderSortIcon = (column) => {
    const index = sortColumns.findIndex((s) => s.column === column);
    if (index === -1) return null;

    const direction = sortColumns[index].direction;
    return (
      <>
        {direction === "asc" ? (
          <TfiAngleDoubleUp className="ms-1" size={12} />
        ) : (
          <TfiAngleDoubleDown className="ms-1" size={12} />
        )}
        {sortColumns.length > 1 && (
          <sup className="ms-1" style={{ fontSize: 10 }}>
            {index + 1}
          </sup>
        )}
      </>
    );
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    return new Date(dateStr).toLocaleString("vi-VN", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  };

  const formatMoney = (value) => {
    return Number(value).toLocaleString("vi-VN") + " ₫";
  };

  return (
    <div className="admin-layout">
      <style>{`
        .admin-layout {
          min-height: 100vh;
          background: #f5f6fa;
        }
        .admin-content {
          padding: 0 8px;
        }
        .admin-header-card,
        .admin-table-card,
        .admin-filter-card {
          border: 0;
          border-radius: 12px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.06);
        }
        .admin-table-card { overflow: hidden; }
        .admin-table-card .card-body { padding: 0; }

        .admin-table thead {
          background: #CFE2FF;
        }
        .admin-table thead th {
          background: #CFE2FF;
          font-weight: 600;
          color: #343a40;
          vertical-align: middle;
        }
        .admin-table tbody tr:hover {
          background: #f6f6f6;
        }
        .admin-table td, .admin-table th {
          padding: 12px 10px;
        }

        .admin-pagination-footer {
          background: #fff;
          border-top: 1px solid #eee;
          padding: 10px 14px;
        }

        .admin-modal .modal-content {
          border-radius: 12px;
          border: 0;
          box-shadow: 0 8px 30px rgba(0,0,0,0.12);
        }

        .placeholder-light::placeholder {
          color: #b8b8b8;
          opacity: 1;
        }
      `}</style>

      <div className="admin-content">
        <Container className="mt-4">
          {/* HEADER */}
          <Card className="mb-4 admin-header-card">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <h3 className="mb-1">Cấu hình phí mượn sách</h3>
                  <p className="text-muted mb-0">
                    Quản lý các mức phí và thời gian mượn sách
                  </p>
                </div>
                <Button
                  variant="primary"
                  size="lg"
                  onClick={() => setShowCreate(true)}
                >
                  + Tạo cấu hình mới
                </Button>
              </div>
            </Card.Body>
          </Card>

          {/* STATS */}
          <Row className="mb-4">
            <Col md={4}>
              <Card className="text-center admin-filter-card">
                <Card.Body>
                  <h5 className="text-muted">Tổng cấu hình</h5>
                  <h2 className="text-primary">{totalElements}</h2>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="text-center admin-filter-card">
                <Card.Body>
                  <h5 className="text-muted">Hiển thị</h5>
                  <h2 className="text-success">{settings.length}</h2>
                </Card.Body>
              </Card>
            </Col>
            <Col md={4}>
              <Card className="text-center admin-filter-card">
                <Card.Body>
                  <h5 className="text-muted">Số dòng/trang</h5>
                  <div className="d-flex justify-content-center align-items-center gap-2">
                    <Form.Select
                      value={size}
                      onChange={(e) => {
                        setSize(Number(e.target.value));
                        setPage(0);
                      }}
                      style={{ width: "100px" }}
                    >
                      <option value="5">5</option>
                      <option value="10">10</option>
                      <option value="20">20</option>
                      <option value="50">50</option>
                    </Form.Select>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* TABLE */}
          <Card className="admin-table-card">
            <Card.Body>
              {loading ? (
                <div className="text-center py-5">
                  <Spinner animation="border" variant="primary" />
                  <p className="mt-3">Đang tải dữ liệu...</p>
                </div>
              ) : settings.length === 0 ? (
                <Alert variant="info" className="m-4">
                  Chưa có cấu hình nào. Nhấn nút "Tạo cấu hình mới" để bắt đầu.
                </Alert>
              ) : (
                <Table hover responsive className="mb-0 admin-table">
                  <thead>
                    <tr>
                      <th
                        onClick={() => handleSort("settingId")}
                        style={{ cursor: "pointer", width: "80px" }}
                        className="text-center"
                      >
                        ID {renderSortIcon("settingId")}
                      </th>
                      <th
                        onClick={() => handleSort("baseFee")}
                        style={{ cursor: "pointer" }}
                        className="text-end"
                      >
                        Phí cơ bản {renderSortIcon("baseFee")}
                      </th>
                      <th
                        onClick={() => handleSort("basePeriodDays")}
                        style={{ cursor: "pointer" }}
                        className="text-center"
                      >
                        Số ngày mượn {renderSortIcon("basePeriodDays")}
                      </th>
                      <th
                        onClick={() => handleSort("extraFeePerDay")}
                        style={{ cursor: "pointer" }}
                        className="text-end"
                      >
                        Phí phạt/ngày {renderSortIcon("extraFeePerDay")}
                      </th>
                      <th
                        onClick={() => handleSort("returnDeadline")}
                        style={{ cursor: "pointer" }}
                        className="text-center"
                      >
                        Hạn trả {renderSortIcon("returnDeadline")}
                      </th>
                      <th
                        onClick={() => handleSort("effectiveDate")}
                        style={{ cursor: "pointer" }}
                      >
                        Thời gian áp dụng {renderSortIcon("effectiveDate")}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {settings.map((s, idx) => {
                      const isLatest = idx === 0;
                      return (
                        <tr key={s.settingId}>
                          <td className="text-center">
                            <Badge bg="secondary">{s.settingId}</Badge>
                          </td>
                          <td className="text-end fw-bold text-primary">
                            {formatMoney(s.baseFee)}
                          </td>
                          <td className="text-center">
                            {s.basePeriodDays} ngày
                          </td>
                          <td className="text-end text-danger">
                            {formatMoney(s.extraFeePerDay)}
                          </td>
                          <td className="text-center">
                            {s.returnDeadline} ngày
                          </td>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              {formatDate(s.effectiveDate)}
                              {isLatest && (
                                <Badge bg="success" pill>
                                  Mới nhất
                                </Badge>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </Table>
              )}
            </Card.Body>

            {!loading && settings.length > 0 && (
              <Card.Footer className="admin-pagination-footer">
                <div className="d-flex justify-content-between align-items-center">
                  <small>
                    Hiển thị {page * size + 1} -{" "}
                    {Math.min((page + 1) * size, totalElements)} trong tổng số{" "}
                    {totalElements} bản ghi
                  </small>

                  <Pagination className="mb-0">
                    <Pagination.First
                      disabled={page === 0}
                      onClick={() => setPage(0)}
                    />
                    <Pagination.Prev
                      disabled={page === 0}
                      onClick={() => setPage((p) => p - 1)}
                    />

                    {[...Array(Math.min(5, totalPages))].map((_, i) => {
                      let pageNum;
                      if (totalPages <= 5) pageNum = i;
                      else if (page < 3) pageNum = i;
                      else if (page >= totalPages - 3)
                        pageNum = totalPages - 5 + i;
                      else pageNum = page - 2 + i;

                      return (
                        <Pagination.Item
                          key={pageNum}
                          active={pageNum === page}
                          onClick={() => setPage(pageNum)}
                        >
                          {pageNum + 1}
                        </Pagination.Item>
                      );
                    })}

                    <Pagination.Next
                      disabled={page === totalPages - 1}
                      onClick={() => setPage((p) => p + 1)}
                    />
                    <Pagination.Last
                      disabled={page === totalPages - 1}
                      onClick={() => setPage(totalPages - 1)}
                    />
                  </Pagination>

                  <Button
                    variant="outline-secondary"
                    size="sm"
                    onClick={() => {
                      setSortColumns([
                        { column: "effectiveDate", direction: "desc" },
                      ]);
                      setPage(0);
                      setSize(10);
                      fetchSettings();
                    }}
                  >
                    <TfiReload className="me-1" /> Làm mới
                  </Button>
                </div>
              </Card.Footer>
            )}
          </Card>

          <CreateSettingModal
            show={showCreate}
            onHide={() => setShowCreate(false)}
            onCreated={() => {
              setPage(0);
              fetchSettings();
            }}
          />
        </Container>
      </div>
    </div>
  );
}

export default SettingList;
