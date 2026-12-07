package com.along.library.exception;

import lombok.Getter;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;

@Getter
public enum ErrorCode {

    // ============================
    // 9999 – Lỗi chung
    // ============================
    UNCATEGORIZED_EXCEPTION(9999, "Lỗi chưa được phân loại", HttpStatus.INTERNAL_SERVER_ERROR),

    // ============================
    // 1001 – 1010: Xác thực / Phân quyền / Token
    // ============================
    UNAUTHENTICATED(1001, "Chưa đăng nhập", HttpStatus.UNAUTHORIZED),
    UNAUTHORIZED(1002, "Không có quyền truy cập", HttpStatus.FORBIDDEN),
    INVALID_CREDENTIALS(1003, "Tên đăng nhập hoặc mật khẩu không đúng", HttpStatus.UNAUTHORIZED),
    INVALID_TOKEN(1004, "Token không hợp lệ hoặc đã hết hạn", HttpStatus.UNAUTHORIZED),
    ACCOUNT_NOT_ACTIVE(1005, "Tài khoản bị cấm", HttpStatus.UNAUTHORIZED),
    EMAIL_NOT_VERIFIED(1006, "Email chưa được xác thực", HttpStatus.UNAUTHORIZED),
    WRONG_PASSWORD(1007, "Mật khẩu không đúng", HttpStatus.BAD_REQUEST), // FIX trùng 1001

    // ============================
// 1008 – 1010: Dữ liệu / Request
// ============================
    INVALID_DATA(1008, "Dữ liệu không hợp lệ", HttpStatus.BAD_REQUEST),
    INVALID_REQUEST(1009, "Request không hợp lệ", HttpStatus.BAD_REQUEST),

    // ============================
    // 1011 – 1030: Người dùng / Tài khoản / Phone / Role / Password
    // ============================
    USERNAME_ALREADY_EXISTS(1011, "Người dùng đã tồn tại", HttpStatus.BAD_REQUEST),
    USER_NOT_EXISTED(1012, "Người dùng không tồn tại", HttpStatus.NOT_FOUND),

    USERNAME_REQUIRED(1013, "Tên đăng nhập hoặc email là bắt buộc", HttpStatus.BAD_REQUEST),
    USERNAME_INVALID(1014, "Tên đăng nhập phải có ít nhất 4-50 ký tự", HttpStatus.BAD_REQUEST),

    PASSWORD_REQUIRED(1015, "Mật khẩu là bắt buộc", HttpStatus.BAD_REQUEST),
    INVALID_PASSWORD(1016, "Mật khẩu phải có ít nhất 6 ký tự", HttpStatus.BAD_REQUEST),
    PASSWORD_INVALID_FORMAT(1017, "Mật khẩu phải chứa chữ hoa, chữ thường, số và ký tự đặc biệt", HttpStatus.BAD_REQUEST),
    PASSWORD_MISMATCH(1018, "Mật khẩu xác nhận không khớp", HttpStatus.BAD_REQUEST),
    PASSWORD_ALREADY_USED(1019, "Mật khẩu đã được sử dụng trước đó", HttpStatus.UNAUTHORIZED),
    PASSWORD_TOO_WEAK(1020, "Mật khẩu quá yếu", HttpStatus.BAD_REQUEST),

    EMAIL_REQUIRED(1021, "Email là bắt buộc", HttpStatus.BAD_REQUEST),
    EMAIL_ALREADY_EXISTS(1022, "Email đã tồn tại", HttpStatus.BAD_REQUEST),
    INVALID_EMAIL_FORMAT(1023, "Định dạng email không hợp lệ", HttpStatus.BAD_REQUEST),

    PHONE_REQUIRED(1024, "Số điện thoại là bắt buộc", HttpStatus.BAD_REQUEST),
    PHONE_ALREADY_EXISTS(1025, "Số điện thoại đã tồn tại", HttpStatus.BAD_REQUEST),
    INVALID_PHONE_FORMAT(1026, "Định dạng số điện thoại không hợp lệ", HttpStatus.BAD_REQUEST),
    PHONE_TOO_SHORT(1027, "Số điện thoại quá ngắn", HttpStatus.BAD_REQUEST),
    PHONE_TOO_LONG(1028, "Số điện thoại quá dài", HttpStatus.BAD_REQUEST),

    ROLE_NOT_EXISTED(1029, "Vai trò không tồn tại", HttpStatus.BAD_REQUEST),

    FULLNAME_REQUIRED(1030, "Họ tên là bắt buộc", HttpStatus.BAD_REQUEST),
    FULLNAME_INVALID(1031, "Họ tên phải có 4-100 ký tự", HttpStatus.BAD_REQUEST),

    ADDRESS_INVALID(1032, "Địa chỉ không hợp lệ", HttpStatus.BAD_REQUEST),
    EMAIL_OR_PHONE_REQUIRED(1033, "Email hoặc số điện thoại là bắt buộc", HttpStatus.BAD_REQUEST),

    UPDATE_PASSWORD_FAILED(1034, "Cập nhật mật khẩu thất bại", HttpStatus.BAD_REQUEST),
    DELETE_FAILED(1035, "Xóa thất bại", HttpStatus.BAD_REQUEST),

    // ============================
    // 1036 – 1045: OTP / Verify email / Email sending
    // ============================
    EMAIL_VERIFICATION_TOKEN_NOT_FOUND(1036, "Token xác thực không tồn tại", HttpStatus.BAD_REQUEST),
    EMAIL_VERIFICATION_TOKEN_EXPIRED(1037, "Token xác thực đã hết hạn", HttpStatus.BAD_REQUEST),
    EMAIL_ALREADY_VERIFIED(1038, "Email đã được xác thực", HttpStatus.BAD_REQUEST),
    ACCOUNT_ALREADY_ACTIVE(1039, "Tài khoản đã được kích hoạt", HttpStatus.BAD_REQUEST),

    INVALID_OTP(1040, "OTP không hợp lệ hoặc đã hết hạn", HttpStatus.BAD_REQUEST), // FIX trùng 1041
    OTP_EXPIRED(1041, "OTP đã hết hạn", HttpStatus.BAD_REQUEST),                 // FIX trùng 1042
    EMAIL_SEND_FAILED(1042, "Gửi email thất bại", HttpStatus.INTERNAL_SERVER_ERROR),

    // ============================
    // 1046 – 1055: Bank Info (NEW)
    // ============================
    BANK_ACCOUNT_NUMBER_REQUIRED(1046, "Số tài khoản là bắt buộc", HttpStatus.BAD_REQUEST),
    BANK_ACCOUNT_NUMBER_INVALID_FORMAT(1047, "Số tài khoản không hợp lệ", HttpStatus.BAD_REQUEST),
    BANK_NAME_REQUIRED(1048, "Tên ngân hàng là bắt buộc", HttpStatus.BAD_REQUEST),
    BANK_NAME_INVALID(1049, "Tên ngân hàng không hợp lệ", HttpStatus.BAD_REQUEST),
    BANK_CODE_REQUIRED(1050, "Mã ngân hàng là bắt buộc", HttpStatus.BAD_REQUEST),
    BANK_CODE_INVALID_FORMAT(1051, "Mã ngân hàng không hợp lệ", HttpStatus.BAD_REQUEST),

    // ============================
    // 1100 – 1110: Avatar & File
    // ============================
    BOOK_NOT_FOUND(1099, "Sách không tồn tại", HttpStatus.NOT_FOUND),

    AVATAR_NOT_FOUND(1100, "Không tìm thấy avatar", HttpStatus.NOT_FOUND),
    FILE_EMPTY(1101, "File tải lên trống", HttpStatus.BAD_REQUEST),

    // ============================
    // 1111 – 1120: Book / Category
    // ============================
    BOOKNAME_EXISTED(1111, "Sách đã tồn tại", HttpStatus.BAD_REQUEST),
    CATEGORY_EXISTED(1112, "Thể loại này đã tồn tại", HttpStatus.BAD_REQUEST),
    DUPLICATED(1113, "Thể loại cha đã tồn tại", HttpStatus.BAD_REQUEST),
    CATEGORY_PARENT_NOT_FOUND(1114, "Không tìm thấy thể loại cha", HttpStatus.BAD_REQUEST),
    CANNOT_CHANGE(1116, "Không thể đổi trạng thái bản sao đã mất thành khả dụng", HttpStatus.BAD_REQUEST),
    CANNOT_DELETE_BORROWED(1117, "Không thể xóa bản sao đang được mượn", HttpStatus.BAD_REQUEST),
    CATEGORY_NOT_FOUND(1115, "Thể loại không tồn tại", HttpStatus.NOT_FOUND),
    // ============================
    // 1200 – 1210: Notification
    // ============================
    NOTIFICATION_NOT_FOUND(1200, "Thông báo không tồn tại", HttpStatus.NOT_FOUND),
    NOTIFICATION_ALREADY_READ(1201, "Thông báo đã được đánh dấu đọc", HttpStatus.BAD_REQUEST),

    // ============================
    // 1211 – 1225: Book Copy / Cart
    // ============================
    COPY_NOT_AVAILABLE(1211, "Sách này không khả dụng để mượn", HttpStatus.BAD_REQUEST),
    BOOK_COPY_NOT_AVAILABLE(1212, "Bản sao của sách không hợp lệ", HttpStatus.BAD_REQUEST),
    BOOK_COPY_NOT_FOUND(1213, "Bản sao không tồn tại", HttpStatus.BAD_REQUEST),

    CART_NOT_FOUND(1214, "Không tìm thấy giỏ hàng", HttpStatus.BAD_REQUEST),
    CART_EMPTY(1215, "Giỏ hàng đang trống", HttpStatus.BAD_REQUEST),
    BOOK_COPY_ALREADY_IN_CART(1216, "Bản sao đã có trong giỏ hàng", HttpStatus.BAD_REQUEST),
    COPY_NOT_IN_CART(1217, "Bản sao không có trong giỏ hàng", HttpStatus.BAD_REQUEST),
    OUT_OF_STOCK(1218, "Đã hết bản sao trong kho!", HttpStatus.BAD_REQUEST),
    DUPLICATE_COPY_ID(1219, "Danh sách bản sao bị trùng lặp", HttpStatus.BAD_REQUEST),

    // ============================
    // 1300 – 1310: Setting
    // ============================
    NO_SETTING_FOUND(1300, "Không tìm thấy cấu hình", HttpStatus.NOT_FOUND),
    NOT_BE_IN_PAST(1301, "Thời gian không được ở quá khứ", HttpStatus.BAD_REQUEST),

    // ============================
    // 1320 – 1330: Promotion
    // ============================
    PROMOTION_NOT_FOUND(1320, "Khuyến mãi không tồn tại", HttpStatus.NOT_FOUND),
    INVALID_PROMOTION_TYPE(1321, "Loại khuyến mãi không hợp lệ cho đơn hàng này", HttpStatus.BAD_REQUEST),
    PROMOTION_EXPIRED(1322, "Ma khuyen mai da het han", HttpStatus.BAD_REQUEST),
    PROMOTION_INACTIVE(1323, "Ma khuyen mai khong con hoat dong", HttpStatus.BAD_REQUEST),
    PROMOTION_OUT_OF_STOCK(1324, "Ma khuyen mai da het luot su dung", HttpStatus.BAD_REQUEST),

    // ============================
    // 1400 – 1410: Order
    // ============================
    ORDER_NOT_FOUND(1400, "Không tìm thấy đơn", HttpStatus.BAD_REQUEST),
    INVALID_ORDER_STATUS(1401, "Trạng thái đơn hàng không hợp lệ", HttpStatus.BAD_REQUEST),
    CANNOT_CANCEL(1402, "Không thể hủy đơn ở trạng thái hiện tại", HttpStatus.BAD_REQUEST),
    ORDER_NOT_OVERDUE(1403, "Đơn hàng chưa đến hạn để chuyển sang quá hạn", HttpStatus.BAD_REQUEST),
    REFUND_NOT_FOUND(1404, "Không thể hoàn tiền", HttpStatus.BAD_REQUEST),
    CANNOT_CANCEL_ORDER(1405, "Không thể hủy đơn", HttpStatus.BAD_REQUEST),

    // ============================
    // 1500 – 1510: Review / Rating
    // ============================
    REVIEW_NOT_FOUND(1500, "Review không tồn tại", HttpStatus.NOT_FOUND),
    REVIEW_ALREADY_EXISTS(1501, "Bạn đã đánh giá sách này rồi", HttpStatus.BAD_REQUEST),
    REVIEW_EDIT_LIMIT_REACHED(1502, "Bạn chỉ được chỉnh sửa review một lần", HttpStatus.BAD_REQUEST),
    CANNOT_REVIEW_BOOK(1503, "Bạn chỉ được review khi đã từng mượn sách này", HttpStatus.BAD_REQUEST),
    CANNOT_REPORT_OWN_REVIEW(1504, "Bạn không thể báo cáo review của chính mình", HttpStatus.BAD_REQUEST),
    REVIEW_REPORT_NOT_FOUND(1505, "Báo cáo review không tồn tại", HttpStatus.NOT_FOUND),

    // ============================
    // 1600 – 1610: Payment / VNPay
    // ============================
    PAYMENT_NOT_FOUND(1600, "Không tìm thấy giao dịch thanh toán", HttpStatus.NOT_FOUND),
    PAYMENT_ALREADY_PROCESSED(1601, "Giao dịch đã được xử lý", HttpStatus.BAD_REQUEST),
    PAYMENT_EXPIRED(1602, "Link thanh toán đã hết hạn", HttpStatus.BAD_REQUEST),
    PAYMENT_INVALID_AMOUNT(1603, "Số tiền không hợp lệ", HttpStatus.BAD_REQUEST),
    PAYMENT_INVALID_CHECKSUM(1604, "Chữ ký không hợp lệ", HttpStatus.BAD_REQUEST),
    PAYMENT_FAILED(1605, "Thanh toán thất bại", HttpStatus.BAD_REQUEST),
    PAYMENT_CANCELLED(1606, "Giao dịch đã bị hủy", HttpStatus.BAD_REQUEST),
    VNPAY_ERROR(1607, "Lỗi từ VNPay", HttpStatus.INTERNAL_SERVER_ERROR),
    VNPAY_TRANSACTION_NOT_FOUND(1608, "Không tìm thấy giao dịch VNPay", HttpStatus.NOT_FOUND),

    // ============================
    // 1700 – 1710: Support / Upload
    // ============================
    SUPPORT_NOT_FOUND(1700, "Ticket hỗ trợ không tồn tại", HttpStatus.NOT_FOUND),
    CANNOT_MODIFY_CLOSED_TICKET(1701, "Không thể sửa ticket đã đóng", HttpStatus.BAD_REQUEST),
    FILE_UPLOAD_FAILED(1702, "Tải lên tệp thất bại", HttpStatus.BAD_REQUEST),
    INVALID_FILE_TYPE(1703, "Loại tệp không được hỗ trợ", HttpStatus.BAD_REQUEST),
    FILE_TOO_LARGE(1704, "Kích thước tệp quá lớn", HttpStatus.BAD_REQUEST);

    private final int code;
    private final String message;
    private final HttpStatusCode statusCode;

    ErrorCode(int code, String message, HttpStatusCode statusCode) {
        this.code = code;
        this.message = message;
        this.statusCode = statusCode;
    }
}