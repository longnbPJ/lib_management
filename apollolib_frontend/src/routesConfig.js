// Public pages
import HomePage from "./pages/Guest/HomePage";
import About from "./pages/Guest/About";
import LoginPage from "./pages/Auth/LoginPage";
import RegisterPage from "./pages/Auth/RegisterPage";
import VerifyEmailPage from "./pages/Auth/VerifyEmailPage";
import SetUsernamePage from "./pages/Auth/SetUsernamePage";
import ForgotPasswordPage from "./pages/Auth/ForgotPasswordPage";
import ResetPasswordPage from "./pages/Auth/ResetPasswordPage";
import BlogListPage from "./pages/Guest/BlogListPage";
import BlogDetailPage from "./pages/Guest/BlogDetailPage";
import BookDetail from "./pages/Guest/BookDetail";
import NotificationPage from "./pages/Notification/NotificationPage";
import PaymentResult from "./pages/Result/PaymentResult";

// Reader pages
import ProfilePage from "./pages/Profile/ProfilePage";
import ChangePasswordPage from "./pages/Profile/ChangePasswordPage";
import BankInfoPage from "./pages/Profile/BankInfoPage";
import SetPassword from "./pages/Reader/SetPassword";
import BorrowOrdersPage from "./pages/Profile/BorrowOrdersPage";
import Checkout from "./pages/Reader/Checkout";
import PaymentHistoryPage from "./pages/Profile/PaymentHistoryPage";

// Librarian pages
import LibrarianBooks from "./pages/Librarian/LibrarianBooks";
import LibrarianBlog from "./pages/Librarian/LibrarianBlog";
import LibrarianCategory from "./pages/Librarian/LibrarianCategory";
import Promotion from "./pages/Librarian/Promotion";
import OfflineBorrow from "./pages/Librarian/OfflineBorrow";
import LibrarianStats from "./pages/Librarian/LibrarianStats";
import LibrarianReviewManager from "./pages/Librarian/LibrarianReviewManager";
import LibrarianBorrowRequest from "./pages/Librarian/LibrarianBorrowRequest";

// Admin pages
import AccountList from "./pages/Admin/AccountList";
import SettingList from "./pages/Admin/SettingList";
import NotificationSendPage from "./pages/Admin/NotificationSendPage";
import NotificationHistoryPage from "./pages/Admin/NotificationHistoryPage";
import NotificationDetailPage from "./pages/Admin/NotificationDetailPage";
import CheckoutBuyBook from "./pages/Reader/CheckoutBuyBook";

export const publicRoutes = [
    { path: "/", element: <HomePage /> },
    { path: "/about", element: <About /> },
    { path: "/login", element: <LoginPage /> },
    { path: "/register", element: <RegisterPage /> },
    { path: "/verify-email", element: <VerifyEmailPage /> },
    { path: "/set-username", element: <SetUsernamePage /> },
    { path: "/forgot-password", element: <ForgotPasswordPage /> },
    { path: "/reset-password", element: <ResetPasswordPage /> },
    { path: "/blogs", element: <BlogListPage /> },
    { path: "/blogs/:blogId", element: <BlogDetailPage /> },
    { path: "/book/:id", element: <BookDetail /> },
    { path: "/notifications", element: <NotificationPage /> },
    { path: "/payment/result", element: <PaymentResult /> },
    { path: "/checkout", element: <Checkout /> },
    { path: "/buybook", element: <CheckoutBuyBook /> },
];

export const readerRoutes = [
    { path: "/profile", element: <ProfilePage />, roles: ["READER", "LIBRARIAN", "ADMIN"] },
    { path: "/change-password", element: <ChangePasswordPage />, roles: ["READER", "LIBRARIAN", "ADMIN"] },
    { path: "/bank-info", element: <BankInfoPage />, roles: ["READER", "LIBRARIAN", "ADMIN"] },
    { path: "/set-password", element: <SetPassword />, roles: ["READER", "LIBRARIAN", "ADMIN"] },
    { path: "/borrowed", element: <BorrowOrdersPage />, roles: ["READER", "LIBRARIAN", "ADMIN"] },
    { path: "/payment/history", element: <PaymentHistoryPage />, roles: ["READER", "LIBRARIAN", "ADMIN"] },
];

export const librarianRoutes = [
    { path: "/librarian/books", element: <LibrarianBooks />, roles: ["LIBRARIAN"] },
    { path: "/librarian/blogs", element: <LibrarianBlog />, roles: ["LIBRARIAN"] },
    { path: "/librarian/categories", element: <LibrarianCategory />, roles: ["LIBRARIAN"] },
    { path: "/librarian/promotions", element: <Promotion />, roles: ["LIBRARIAN"] },
    { path: "/librarian/borrow", element: <OfflineBorrow />, roles: ["LIBRARIAN"] },
    { path: "/librarian/review-manager", element: <LibrarianReviewManager />, roles: ["LIBRARIAN"] },
    { path: "/librarian/borrow-request", element: <LibrarianBorrowRequest />, roles: ["LIBRARIAN"] },
    { path: "/librarian/stats", element: <LibrarianStats />, roles: ["LIBRARIAN"] },
];

export const adminRoutes = [
    { path: "/admin/accounts", element: <AccountList />, roles: ["ADMIN"] },
    { path: "/admin/settings", element: <SettingList />, roles: ["ADMIN"] },
    { path: "/admin/notifications/send", element: <NotificationSendPage />, roles: ["ADMIN"] },
    { path: "/admin/notifications/history", element: <NotificationHistoryPage />, roles: ["ADMIN"] },
    { path: "/admin/notifications/:id", element: <NotificationDetailPage />, roles: ["ADMIN"] },
];
