import React, { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "../api/AuthProvider";

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { account, loadingAccount, isLoggingOut } = useContext(AuthContext);

    if (loadingAccount) return null;

    if (isLoggingOut) return <Navigate to="/" replace />;

    if (!account) return <Navigate to="/login" replace />;

    const status = account.status?.toLowerCase();
    if (status !== "active") {
        return <Navigate to="/" replace />;
    }

    if (allowedRoles?.length) {
        const role = account.role?.roleName?.toUpperCase();
        if (!allowedRoles.map(r => r.toUpperCase()).includes(role)) {
            return <Navigate to="/" replace />;
        }
    }

    return children;
};

export default ProtectedRoute;
