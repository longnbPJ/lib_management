import React, { createContext, useState, useEffect, useCallback } from "react";
import api from "./axios";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [account, setAccount] = useState(undefined);
  const [loadingAccount, setLoadingAccount] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  /* -------------------------------------------------------
     Load account từ localStorage khi app mount
  ------------------------------------------------------- */
  useEffect(() => {
    const stored = localStorage.getItem("account");

    if (stored) {
      setAccount(JSON.parse(stored));
    } else {
      setAccount(null);
    }

    setLoadingAccount(false);
  }, []);

  /* -------------------------------------------------------
     Update account state + localStorage
     Guard account=null để tránh spread null
  ------------------------------------------------------- */
  const updateAccount = useCallback(
    (updated) => {
      const newAccount = { ...(account || {}), ...updated };
      setAccount(newAccount);
      localStorage.setItem("account", JSON.stringify(newAccount));
    },
    [account]
  );

  /* -------------------------------------------------------
     Login:
     - lưu token/refreshToken/account
     - sync guest_cart lên server (tuần tự)
  ------------------------------------------------------- */
  const login = useCallback(async (authData) => {
    const {
      token,
      refreshToken,
      account: loginAccount,
    } = authData.result;

    localStorage.setItem("token", token);
    localStorage.setItem("refreshToken", refreshToken);
    localStorage.setItem("account", JSON.stringify(loginAccount));

    setAccount(loginAccount);
    setIsLoggingOut(false);

    const guestCart = JSON.parse(localStorage.getItem("guest_cart") || "[]");

    if (guestCart.length > 0) {
      try {
        for (const item of guestCart) {
          await api.post("/cart/add", {
            accountId: loginAccount.accountId,
            bookId: item.bookId,
            condition: item.condition,
            copyId: item.copyId,
          });
        }
        localStorage.removeItem("guest_cart");
      } catch (e) {
        // Nếu sync fail, giữ guest_cart lại để user thử lại sau
        console.error("Sync giỏ hàng lỗi:", e);
      }
    }
  }, []);

  /* -------------------------------------------------------
     Logout:
     - set trạng thái đang logout
     - clear localStorage
     - clear account state
  ------------------------------------------------------- */
  const logout = useCallback(() => {
    setIsLoggingOut(true);

    localStorage.removeItem("token");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("account");

    setAccount(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        account,
        login,
        logout,
        updateAccount,
        loadingAccount,
        isLoggingOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
