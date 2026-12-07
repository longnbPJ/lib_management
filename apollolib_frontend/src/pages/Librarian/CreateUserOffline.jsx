import React, { useEffect, useState } from "react";
import api from "../../api/axios";
import { Button, Card } from "react-bootstrap";
import {
  showSuccess,
  showError,
  showWarning,
  showConfirm,
} from "../../components/Alert";
function CreateUserOffline({ onSelectUser }) {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  const [showPopup, setShowPopup] = useState(false);

  const [createForm, setCreateForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
  });

  const [creating, setCreating] = useState(false);
  const [popupMsg, setPopupMsg] = useState("");

  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    const res = await api.get("/librarian/accounts");
    setUsers(res.data.result);
  };

  const filtered = users.filter(
    (u) =>
      (u.fullName || "").toLowerCase().includes(search.toLowerCase()) ||
      (u.userName || "").toLowerCase().includes(search.toLowerCase()) ||
      (u.phone || "").toLowerCase().includes(search.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(search.toLowerCase())
  );

  const handleInputChange = (e) => {
    setCreateForm({ ...createForm, [e.target.name]: e.target.value });
    setFieldErrors({ ...fieldErrors, [e.target.name]: null }); // Clear lỗi từng field
  };

  const handleCreate = async () => {
    setCreating(true);

    try {
      const payload = {
        email: createForm.email,
        phone: createForm.phone,
        fullName: createForm.fullName,
        address: createForm.address,
      };

      const res = await api.post("/librarian/accounts", payload);

      showSuccess(res.data.message || "Tạo thành công!");
      await fetchUsers();

      setShowPopup(false);
      setCreateForm({
        fullName: "",
        email: "",
        phone: "",
        address: "",
      });

    } catch (err) {
      console.log("ERR:", err);

      const data = err.response?.data;

      if (data?.result) {
        setFieldErrors(data.result);
        return;
      }

    } finally {
      setCreating(false);
    }
  };



  return (
    <div>
      <h5 className="fw-bold mb-3">Chọn tài khoản Offline</h5>

      <input
        type="text"
        className="form-control mb-3"
        placeholder="Tìm theo tên, sđt, email..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <div
        className="list-group"
        style={{
          maxHeight: "340px",
          overflowY: "auto",
          paddingRight: "6px",
        }}
      >
        {filtered
          .filter((u) => u.status === "active")
          .map((user) => (
            <Card
              key={user.accountId}
              className="mb-2 p-3"
              onClick={() => {
                if (selected === user.accountId) {
                  setSelected(null);
                  onSelectUser(null);
                } else {
                  setSelected(user.accountId);
                  onSelectUser(user);
                }
              }}

              style={{
                cursor: "pointer",
                boxShadow:
                  selected === user.accountId
                    ? "0 6px 16px rgba(0,0,0,0.25)"
                    : "0 2px 6px rgba(0,0,0,0.1)",
                border:
                  selected === user.accountId
                    ? "1px solid #0d6efd"
                    : "1px solid #ddd",
              }}
            >
              <div className="d-flex justify-content-between">
                <div>
                  <strong>{user.fullName}</strong>
                  <div className="small text-muted">{user.userName}</div>
                </div>
                <div className="text-end small">
                  <div>{user.phone || "Không có số điện thoại"}</div>
                  <div className="text-muted">
                    {user.email || "Không có email"}
                  </div>
                </div>
              </div>
            </Card>
          ))}
      </div>

      <Button className="mt-3 w-100" onClick={() => setShowPopup(true)}>
        + Tạo tài khoản offline
      </Button>

      {showPopup && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center"
          style={{ background: "rgba(0,0,0,0.4)", zIndex: 9999 }}
        >
          <div
            className="bg-white p-4 rounded shadow"
            style={{ width: "420px", maxHeight: "90vh", overflowY: "auto" }}
          >
            <h5 className="text-center mb-3">Tạo tài khoản offline</h5>

            {popupMsg && <div className="alert alert-danger">{popupMsg}</div>}

            <input
              className={`form-control mb-2 ${fieldErrors.fullName ? "is-invalid" : ""
                }`}
              placeholder="Họ tên"
              name="fullName"
              value={createForm.fullName}
              onChange={handleInputChange}
            />
            {fieldErrors.fullName && (
              <div className="invalid-feedback">{fieldErrors.fullName}</div>
            )}

            {/* EMAIL */}
            <input
              className={`form-control mb-2 ${fieldErrors.email ? "is-invalid" : ""
                }`}
              placeholder="Email"
              name="email"
              value={createForm.email}
              onChange={handleInputChange}
            />
            {fieldErrors.email && (
              <div className="invalid-feedback">{fieldErrors.email}</div>
            )}

            {/* PHONE */}
            <input
              className={`form-control mb-2 ${fieldErrors.phone ? "is-invalid" : ""
                }`}
              placeholder="Số điện thoại"
              name="phone"
              value={createForm.phone}
              onChange={handleInputChange}
            />
            {fieldErrors.phone && (
              <div className="invalid-feedback">{fieldErrors.phone}</div>
            )}

            {/* ADDRESS */}
            <input
              className={`form-control mb-2 ${fieldErrors.address ? "is-invalid" : ""
                }`}
              placeholder="Địa chỉ"
              name="address"
              value={createForm.address}
              onChange={handleInputChange}
            />
            {fieldErrors.address && (
              <div className="invalid-feedback">{fieldErrors.address}</div>
            )}

            <div className="d-flex justify-content-end">
              <button
                className="btn btn-secondary me-2"
                onClick={() => setShowPopup(false)}
              >
                Đóng
              </button>
              <button
                className="btn btn-primary"
                onClick={handleCreate}
                disabled={creating}
              >
                {creating ? "Đang tạo..." : "Tạo tài khoản"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CreateUserOffline;