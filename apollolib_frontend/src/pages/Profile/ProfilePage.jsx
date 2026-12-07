import React, { useContext, useEffect, useState } from "react";
import {
  Container,
  Row,
  Col,
  Spinner,
  Card,
  Button,
  Form,
  Alert,
} from "react-bootstrap";
import api from "../../api/axios";
import {
  showConfirm,
  showSuccess,
  showError,
  showToast,
} from "../../components/Alert";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../api/AuthProvider";
import HeaderHome from "../../components/HederHome";
import SidebarHome from "../../components/SidebarHome";

import {
  FaPen,
  FaTimes,
  FaUser,
  FaEnvelope,
  FaPhone,
  FaHome,
  FaStar,
  FaCheckCircle,
  FaCalendarAlt,
} from "react-icons/fa";

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({});
  const { account, loadingAccount, logout, updateAccount, isLoggingOut } =
    useContext(AuthContext);

  const [editFields, setEditFields] = useState({
    fullName: false,
    email: false,
    phone: false,
    address: false,
  });

  const [previewAvatar, setPreviewAvatar] = useState(null);
  const [newAvatarFile, setNewAvatarFile] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    if (loadingAccount) return;
    if (isLoggingOut) return;
    if (account === null) navigate("/login");
  }, [account, loadingAccount, isLoggingOut, navigate]);

  useEffect(() => {
    const saved = localStorage.getItem("profileData");

    if (saved && account && JSON.parse(saved).accountId === account.accountId) {
      const data = JSON.parse(saved);
      setUser(data);
      setFormData({
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        address: data.address,
      });
      setLoading(false);
      return;
    }

    api
      .get("/my-info")
      .then((res) => {
        const data = res.data.result;
        setUser(data);
        setFormData({
          fullName: data.fullName,
          email: data.email,
          phone: data.phone,
          address: data.address,
        });
        localStorage.setItem("profileData", JSON.stringify(data));
      })
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [account]);

  if (loading) return <Spinner animation="border" />;
  if (!user) return <p>Không có dữ liệu người dùng</p>;

  const handleSaveAvatar = async () => {
    if (!newAvatarFile) {
      showError("Chưa chọn ảnh");
      return;
    }

    const form = new FormData();
    form.append("avatar", newAvatarFile);

    const json = JSON.stringify({
      fullName: user?.fullName,
      email: user?.email,
      phone: user?.phone,
      address: user?.address,
    });
    form.append("data", new Blob([json], { type: "application/json" }));

    try {
      const res = await api.put("/my-info/avatar", form);
      const updatedUser = res?.data?.result;

      showSuccess("Cập nhật avatar thành công");

      setUser(updatedUser);
      localStorage.setItem("profileData", JSON.stringify(updatedUser));
      updateAccount(updatedUser);

      setNewAvatarFile(null);
      setPreviewAvatar(null);

      const input = document.getElementById("avatarInput");
      if (input) input.value = "";
    } catch (err) {
      console.error("avatar upload 400 body:", err.response?.data);
      showError(err.response?.data?.message || "Lỗi khi lưu avatar");
    }
  };

  const toggleEdit = (field) => {
    setErrors((prev) => ({ ...prev, [field]: "" }));
    if (editFields[field]) {
      setFormData((prev) => ({ ...prev, [field]: user[field] }));
    }
    setEditFields((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const handleSave = async (skipConfirm = false) => {
    const hasChanged = ["fullName", "email", "phone", "address"].some(
      (field) => formData[field] !== user[field]
    );

    if (!hasChanged) {
      showToast("Thông tin không thay đổi", "info");
      return true;
    }

    if (!skipConfirm) {
      const confirmed = await showConfirm(
        "Xác nhận",
        "Bạn có chắc muốn cập nhật thông tin?"
      );
      if (!confirmed) return false;
    }

    setErrors({});
    setMessage("");

    try {
      const res = await api.put("/my-info", formData);
      const data = res?.data;

      if (data.code === 1000) {
        showSuccess(data.message || "Cập nhật thành công");
        setSuccess(true);

        const mergedUser = { ...user, ...formData };
        setUser(mergedUser);
        setEditFields({
          fullName: false,
          email: false,
          phone: false,
          address: false,
        });

        localStorage.setItem("profileData", JSON.stringify(mergedUser));
        updateAccount(mergedUser);

        return true;
      }

      setSuccess(false);
      if (data.result && typeof data.result === "object") {
        setErrors(data.result);
        setMessage("");
      } else {
        setMessage(data.message || "Cập nhật thất bại");
        showError(data.message || "Cập nhật thất bại");
      }
      return false;
    } catch (err) {
      const data = err.response?.data;
      setSuccess(false);

      if (data?.result && typeof data.result === "object") {
        setErrors(data.result);
        setMessage("");
      } else {
        setMessage(data?.message || "Cập nhật thất bại");
        showError(data?.message || "Cập nhật thất bại");
      }
      return false;
    }
  };

  const renderEditButton = (field) => {
    return editFields[field] ? (
      <Button
        size="sm"
        variant="outline-danger"
        onClick={() => toggleEdit(field)}
      >
        <FaTimes />
      </Button>
    ) : (
      <Button
        size="sm"
        variant="outline-secondary"
        onClick={() => toggleEdit(field)}
      >
        <FaPen color="black" />
      </Button>
    );
  };

  const handleSaveAll = async () => {
    const profileChanged = ["fullName", "email", "phone", "address"].some(
      (field) => formData[field] !== user[field]
    );

    if (!profileChanged) {
      showToast("Thông tin không thay đổi", "info");
      return;
    }

    const confirmed = await showConfirm(
      "Xác nhận",
      "Bạn có chắc muốn cập nhật thông tin tài khoản?"
    );
    if (!confirmed) return;

    const ok = await handleSave(true);
    if (ok) showSuccess("Cập nhật thành công");
    else showError("Cập nhật thất bại, vui lòng kiểm tra lại thông tin");
  };

  return (
    <div style={{ paddingTop: "100px" }}>
      <HeaderHome />
      <SidebarHome logout={logout} />

      <Container className="py-4" style={{ marginTop: "70px" }}>
        <Row>
          <Col>
            <div className="text-center mb-3">
              <div
                style={{
                  width: "120px",
                  height: "120px",
                  borderRadius: "50%",
                  overflow: "hidden",
                  margin: "0 auto",
                  cursor: "pointer",
                  border: "3px solid #0d6efd",
                }}
                onClick={() => document.getElementById("avatarInput").click()}
              >
                <img
                  src={
                    previewAvatar ||
                    account?.avatar ||
                    "https://cdn-icons-png.flaticon.com/512/149/149071.png"
                  }
                  alt="Avatar"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    backgroundColor: "#e9ecef",
                  }}
                />
              </div>

              <input
                type="file"
                accept="image/*"
                id="avatarInput"
                style={{ display: "none" }}
                onChange={(e) => {
                  const file = e?.target?.files[0];
                  if (file) {
                    setNewAvatarFile(file);
                    const reader = new FileReader();
                    reader.onload = (ev) =>
                      setPreviewAvatar(ev?.target?.result);
                    reader.readAsDataURL(file);
                  }
                }}
              />

              {newAvatarFile && (
                <div className="mt-3">
                  <Button
                    variant="outline-primary"
                    size="sm"
                    onClick={handleSaveAvatar}
                  >
                    Lưu avatar
                  </Button>
                </div>
              )}
            </div>

            <h2 className="mt-3">Thông tin tài khoản</h2>
            <Card>
              <Card.Body>
                {message && (
                  <Alert variant={success ? "success" : "danger"}>
                    {message}
                  </Alert>
                )}

                {["fullName", "email", "phone", "address"].map((field) => (
                  <Row className="mb-2 align-items-center" key={field}>
                    <Col md={3} className="d-flex align-items-center">
                      <strong>
                        {field === "fullName" ? (
                          <>
                            <FaUser className="me-1" /> Họ và tên
                          </>
                        ) : field === "email" ? (
                          <>
                            <FaEnvelope className="me-1" /> Email
                          </>
                        ) : field === "phone" ? (
                          <>
                            <FaPhone className="me-1" /> Số điện thoại
                          </>
                        ) : (
                          <>
                            <FaHome className="me-1" /> Địa chỉ
                          </>
                        )}
                        :
                      </strong>
                    </Col>

                    <Col style={{ minWidth: 0 }}>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        {editFields[field] ? (
                          <Form.Control
                            type={field === "email" ? "email" : "text"}
                            value={formData[field]}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                [field]: e.target.value,
                              })
                            }
                            isInvalid={!!errors[field]}
                            style={{ flex: 1, minWidth: 0 }}
                          />
                        ) : (
                          <span style={{ flex: 1, minWidth: 0 }}>
                            {user[field] || (
                              <em className="text-muted">(Chưa có)</em>
                            )}
                          </span>
                        )}

                        <div style={{ flexShrink: 0 }}>
                          {renderEditButton(field)}
                        </div>
                      </div>

                      {errors[field] && (
                        <Form.Control.Feedback
                          type="invalid"
                          style={{ display: "block" }}
                        >
                          {errors[field]}
                        </Form.Control.Feedback>
                      )}
                    </Col>
                  </Row>
                ))}

                <hr />

                <Row className="mb-2">
                  <Col>
                    <div
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        padding: "8px 12px",
                        borderRadius: "12px",
                        fontWeight: "500",
                        fontSize: "1rem",
                        gap: "8px",
                        position: "relative",
                        zIndex: 0,
                      }}
                    >
                      <FaStar style={{ color: "#FFD700" }} />
                      <span>Điểm xếp hạng:</span>
                      <span>{user.usedBalance}</span>

                      <div
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          height: "100%",
                          borderRadius: "12px",
                          padding: "3px",
                          background:
                            "linear-gradient(270deg, red, orange, yellow, green, blue, indigo, violet, red)",
                          backgroundSize: "1400% 1400%",
                          animation: "rainbowBorder 8s ease infinite",
                          zIndex: -1,
                        }}
                      >
                        <div
                          style={{
                            background: "white",
                            borderRadius: "9px",
                            width: "100%",
                            height: "100%",
                          }}
                        />
                      </div>
                    </div>
                  </Col>
                  <style>
                    {`
                      @keyframes rainbowBorder {
                        0% { background-position: 0% 50%; }
                        50% { background-position: 100% 50%; }
                        100% { background-position: 0% 50%; }
                      }
                    `}
                  </style>
                </Row>

                <Row className="mb-2">
                  <Col className="d-flex align-items-center">
                    <FaUser className="me-2" />
                    <strong style={{ width: "150px" }}>Vai trò:</strong>
                    <span>{user.role?.roleName || "Chưa xác định"}</span>
                  </Col>
                </Row>

                <Row className="mb-2">
                  <Col className="d-flex align-items-center">
                    <FaCheckCircle className="me-2" />
                    <strong style={{ width: "150px" }}>Trạng thái:</strong>
                    <span>{user.status}</span>
                  </Col>
                </Row>

                <Row className="mb-2">
                  <Col className="d-flex align-items-center">
                    <FaCalendarAlt className="me-2" />
                    <strong style={{ width: "150px" }}>Ngày tạo:</strong>
                    <span>{new Date(user.createdAt).toLocaleString()}</span>
                  </Col>
                </Row>

                <div className="mt-3">
                  <Button
                    variant="success"
                    style={{ height: "40px", minWidth: "70px" }}
                    onClick={handleSaveAll}
                  >
                    Lưu
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default ProfilePage;