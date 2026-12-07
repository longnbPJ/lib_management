import React, { useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import api from "../../api/axios";

function SetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!password || !confirm) {
      setError("Mat khau khong duoc de trong");
      return;
    }

    if (password !== confirm) {
      setError("Mat khau nhap lai khong khop");
      return;
    }

    try {
      const res =await api.post("/auth/offline/set-password", {
        token: token,
        password: password
      });

      setSuccess("Dat mat khau thanh cong! Dang chuyen den trang dang nhap...");
      setTimeout(() => navigate("/login"), 2000);

    } catch (err) {
      console.error(err);
      setError("Token het han hoac khong hop le.");
    }
  };

  return (
    <div style={{ maxWidth: "420px", margin: "80px auto", padding: "20px", border: "1px solid #ddd", borderRadius: "8px" }}>
      <h3 style={{ marginBottom: "20px", textAlign: "center" }}>Dat mat khau moi</h3>

      {error && <div style={{ color: "red", marginBottom: "10px" }}>{error}</div>}
      {success && <div style={{ color: "green", marginBottom: "10px" }}>{success}</div>}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "15px" }}>
          <label>Mat khau moi</label>
          <input
            type="password"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Nhap mat khau moi"
          />
        </div>

        <div style={{ marginBottom: "15px" }}>
          <label>Nhap lai mat khau</label>
          <input
            type="password"
            className="form-control"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Nhap lai mat khau"
          />
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: "100%" }}>
          Xac nhan
        </button>
      </form>
    </div>
  );
}

export default SetPassword;
