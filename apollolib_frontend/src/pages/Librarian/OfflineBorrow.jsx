import React, { useContext, useEffect, useState } from "react";
import CreateUserOffline from "./CreateUserOffline";
import OfflineBookSelect from "./OfflineBookSelect";
import { AuthContext } from "../../api/AuthProvider";
import { showError } from "../../components/Alert";
import { useNavigate } from "react-router-dom";
function OfflineBorrow() {
  const [selectedUser, setSelectedUser] = useState(null);
  const { account, loadingAccount } = useContext(AuthContext);
  const navigate = useNavigate();
  useEffect(() => {
    if (loadingAccount) return;

    if (!account || account.role.roleName !== "librarian") {
      showError("Bạn không có quyền truy cập trang này!");
      navigate("/");
    }
  }, [account, loadingAccount, navigate]);
  return (
    <div className="librarian-layout librarian-content " style={{ marginTop: "60px" }}>
      <div className="container mt-4">
        <div className="row">
          <div className="col-md-4">
            <CreateUserOffline onSelectUser={setSelectedUser} />
          </div>

          <div className="col-md-8">
            <OfflineBookSelect selectedUser={selectedUser} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default OfflineBorrow;
