package com.along.library.service.impl;

import com.along.library.dto.request.*;
import com.along.library.entity.Role;
import com.along.library.dto.request.*;
import com.along.library.dto.response.AccountResponse;
import com.along.library.entity.*;
import com.along.library.entity.account.Account;
import com.along.library.entity.account.AccountStatus;
import com.along.library.entity.email.EmailVToken;
import com.along.library.entity.email.EmailVTokenPurpose;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.mapper.AccountMapper;
import com.along.library.repository.AccountRepository;
import com.along.library.repository.EmailVTokenRepository;
import com.along.library.repository.RoleRepository;
import com.along.library.service.AccountService;
import com.along.library.service.UploadImageFile;
import com.along.library.service.email.EmailVService;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class AccountServiceImpl implements AccountService {

    AccountRepository accountRepository;
    AccountMapper accountMapper;
    PasswordEncoder passwordEncoder;
    RoleRepository roleRepository;
    EmailVService emailVService;
    EmailVTokenRepository  emailVTokenRepository;
    UploadImageFile uploadImageFile;

    // ======================================
    // USER SECTION
    // ======================================

    @Override
    public AccountResponse getMyInfo() {
        var context = SecurityContextHolder.getContext();
        String userName = context.getAuthentication().getName();

        Account account = accountRepository.findAccountByUserName(userName)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        return accountMapper.toAccountResponse(account);
    }

    @Override
    public AccountResponse updateMyInfo(AccountUpdateRequest request) {
        String userName = SecurityContextHolder.getContext().getAuthentication().getName();

        Account account = accountRepository.findAccountByUserName(userName)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        String oldEmail = account.getEmail();
        String newEmail = request.getEmail();

        if (!oldEmail.equalsIgnoreCase(newEmail)) {
            final Integer currentId = account.getAccountId();
            accountRepository.findAccountByEmail(newEmail)
                    .filter(a -> !a.getAccountId().equals(currentId))
                    .ifPresent(a -> {
                        throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTS, "email");
                    });
        }

        accountMapper.updateAccount(request, account);
        account = accountRepository.save(account);

        if (!oldEmail.equalsIgnoreCase(newEmail)) {
            emailVService.sendVerifyChangeEmail(account, newEmail);
        }

        return accountMapper.toAccountResponse(account);
    }


    @Override
    public AccountResponse updateAvatar(MultipartFile avatarFile,
                                        Authentication authentication) {

        String username = authentication.getName();

        Account account = accountRepository.findAccountByUserName(username)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        if (avatarFile != null && !avatarFile.isEmpty()) {
            try {

                // Upload lên Cloudinary
                String avatarUrl = uploadImageFile.upload(avatarFile);

                // Lưu URL vào DB
                account.setAvatar(avatarUrl);

            } catch (Exception e) {
                throw new RuntimeException("Lỗi khi upload avatar: " + e.getMessage(), e);
            }
        }

        Account saved = accountRepository.save(account);
        return accountMapper.toAccountResponse(saved);
    }

    @Override
    public void changeMyPassword(RequestPassword request) {
        var context = SecurityContextHolder.getContext();
        String userName = context.getAuthentication().getName();

        Account account = accountRepository.findAccountByUserName(userName)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        if (!passwordEncoder.matches(request.getOldPass(), account.getPasswordHash())) {
            throw new AppException(ErrorCode.WRONG_PASSWORD, "oldPass");
        }

        if (passwordEncoder.matches(request.getNewPass(), account.getPasswordHash())) {
            throw new AppException(ErrorCode.PASSWORD_ALREADY_USED, "newPass");
        }

        account.setPasswordHash(passwordEncoder.encode(request.getNewPass()));
        accountRepository.save(account);
    }

    // ======================================
    // ADMIN SECTION
    // ======================================

    @Override
    public void createAccountByAdmin(AccountAdminRequest request) {

        if (accountRepository.existsAccountByEmail(request.getEmail()))
            throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTS, "email");

        if (accountRepository.existsAccountByPhone(request.getPhone()))
            throw new AppException(ErrorCode.PHONE_ALREADY_EXISTS, "phone");

        // Map từ request -> Account (đã ignore userName, fullName, address trong mapper)
        Account account = accountMapper.toCreateAccountFromAdmin(request);

        account.setUserName(UUID.randomUUID().toString());

        // fullName, address user cũng tự set
        account.setFullName(null);
        account.setAddress(null);

        // Mật khẩu random -> user tự đặt lại qua mail
        account.setPasswordHash(passwordEncoder.encode(UUID.randomUUID().toString()));

        // Set role
        Role role = roleRepository.findById(request.getRoleId())
                .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_EXISTED));
        account.setRole(role);

        // Tài khoản chưa active – phải verify email
        account.setStatus(AccountStatus.inactive);

        // Lưu DB
        account = accountRepository.save(account);

        // Gửi mail xác thực để user tự đặt mật khẩu & username
        emailVService.sendVerifyAdminCreate(account);
    }

    private void updateAccountRoleAndStatus(AccountAdminRequest request, Account account) {

        // Cập nhật role
        if (request.getRoleId() != null) {
            Role role = roleRepository.findById(request.getRoleId())
                    .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_EXISTED));
            account.setRole(role);
        }

        // Cập nhật status
        if (request.getStatus() != null) {
            account.setStatus(AccountStatus.valueOf(request.getStatus()));
        }
    }

    @Override
    public void deleteAccountByAdmin(Integer accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        try {
            accountRepository.delete(account);
        } catch (Exception e) {
            throw new AppException(ErrorCode.DELETE_FAILED);
        }
    }

    @Override
    public Page<AccountResponse> getAllAccounts(
            int page,
            int size,
            List<SortField> sort,
            String keyword,
            AccountStatus status,
            Integer roleId,
            LocalDate startDate,
            LocalDate endDate) {
        // Build Sort
        Sort sortObj;
        if (sort == null || sort.isEmpty()) {
            sortObj = Sort.by("accountId").ascending();
        } else {
            List<Sort.Order> orders = sort.stream()
                    .map(s -> new Sort.Order(
                            "desc".equalsIgnoreCase(s.getDir()) ? Sort.Direction.DESC : Sort.Direction.ASC,
                            s.getField()))
                    .toList();
            sortObj = Sort.by(orders);
        }

        Pageable pageable = PageRequest.of(page, size, sortObj);

        Specification<Account> spec = Specification.where((root, query, cb) -> cb.conjunction());

        if (keyword != null && !keyword.isBlank()) {
            String like = "%" + keyword.trim().toLowerCase() + "%";
            spec = spec.and((root, query, cb) -> cb.or(
                    cb.like(cb.lower(root.get("userName")), like),
                    cb.like(cb.lower(root.get("email")), like),
                    cb.like(cb.lower(root.get("fullName")), like),
                    cb.like(cb.lower(root.get("phone")), like),
                    cb.like(cb.lower(root.get("address")), like),
                    cb.like(cb.lower(root.join("role").get("roleName")), like)));
        }

        if (status != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.get("status"), status));
        }

        if (roleId != null) {
            spec = spec.and((root, query, cb) -> cb.equal(root.join("role").get("roleId"), roleId));
        }

        if (startDate != null) {
            spec = spec
                    .and((root, query, cb) -> cb.greaterThanOrEqualTo(root.get("createdAt"), startDate.atStartOfDay()));
        }

        if (endDate != null) {
            spec = spec
                    .and((root, query, cb) -> cb.lessThanOrEqualTo(root.get("createdAt"), endDate.atTime(23, 59, 59)));
        }

        Page<Account> accounts = accountRepository.findAll(spec, pageable);

        List<AccountResponse> responses = accounts.getContent().stream()
                .map(accountMapper::toAccountResponse)
                .toList();

        return new PageImpl<>(responses, pageable, accounts.getTotalElements());
    }

    // ======================================
    // LIBRARIAN SECTION
    // ======================================

    @Override
    public void createAccountByLibrarian(AccountLibrarianRequest request) {
        if (accountRepository.existsAccountByEmail(request.getEmail()))
            throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTS, "email");

        if (accountRepository.existsAccountByPhone(request.getPhone()))
            throw new AppException(ErrorCode.PHONE_ALREADY_EXISTS, "phone");

        Account account = accountMapper.toCreateAccountFromLibrarian(request);

        account.setUserName(UUID.randomUUID().toString());

        account.setFullName(request.getFullName());
        account.setAddress(request.getAddress());

        // Mật khẩu random -> user tự đặt lại qua mail
        account.setPasswordHash(passwordEncoder.encode(UUID.randomUUID().toString()));

        // Set role
        Role role = roleRepository.findById(3)
                .orElseThrow(() -> new AppException(ErrorCode.ROLE_NOT_EXISTED));
        account.setRole(role);

        // Tài khoản chưa active – phải verify email
        account.setStatus(AccountStatus.inactive);

        // Lưu DB
        account = accountRepository.save(account);

        // Gửi mail xác thực để user tự đặt mật khẩu & username
        emailVService.sendVerifyAdminCreate(account);
    }

    @Override
    public List<AccountResponse> getAllAccountsByLibrarian() {
        return accountRepository.findAllByLibrarian()
                .stream()
                .map(accountMapper::toAccountResponse)
                .toList();
    }

    @Override
    public AccountResponse updateAccountByAdmin(AccountAdminRequest request) {

        Account account = accountRepository.findById(request.getAccountId())
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        // CHỈ CHO PHÉP update role + status
        updateAccountRoleAndStatus(request, account);

        account = accountRepository.save(account);
        return accountMapper.toAccountResponse(account);
    }

    // ======================================
    // COMMON SECTION
    // ======================================

    @Override
    public AccountResponse getAccountById(Integer accountId) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));
        return accountMapper.toAccountResponse(account);
    }


    @Override
    public void setPasswordByToken(String token, SetPasswordRequest request) {

        // 1. Lấy token và kiểm tra hợp lệ
        EmailVToken vToken = emailVTokenRepository.findByToken(token)
                .orElseThrow(() -> new AppException(ErrorCode.INVALID_TOKEN));

        if (vToken.getVerified() || vToken.isExpired()) {
            throw new AppException(ErrorCode.INVALID_TOKEN);
        }

        // 2. Kiểm tra loại token có được phép set password không
        if (vToken.getPurpose() != EmailVTokenPurpose.RESET_PASSWORD &&
                vToken.getPurpose() != EmailVTokenPurpose.VERIFY_ADMIN_CREATE) {
            throw new AppException(ErrorCode.INVALID_TOKEN);
        }

        // 3. Kiểm tra confirm password
        if (!request.getNewPass().equals(request.getConfirmPass())) {
            throw new AppException(ErrorCode.PASSWORD_MISMATCH);
        }

        // 4. Lấy account từ token
        Account account = vToken.getAccount();

        // 5. Với VERIFY_ADMIN_CREATE: Bắt buộc phải có username
        if (vToken.getPurpose() == EmailVTokenPurpose.VERIFY_ADMIN_CREATE) {
            if (account.getUserName() == null || account.getUserName().isBlank()) {
                throw new AppException(ErrorCode.USERNAME_REQUIRED);
            }
        }

        // 6. Set mật khẩu mới
        account.setPasswordHash(passwordEncoder.encode(request.getNewPass()));

        // 7. Active account nếu đang inactive và không bị banned
        if (account.getStatus() == AccountStatus.inactive) {
            account.setStatus(AccountStatus.active);
        }

        // 8. Lưu account
        accountRepository.save(account);

        // 9. Đánh dấu token đã verified
        vToken.setVerified(true);
        emailVTokenRepository.save(vToken);
    }

    @Override
    public void setUsernameByToken(String token, SetUsernameRequest request) {

        // 1. Lấy token và kiểm tra hợp lệ
        EmailVToken vToken = emailVTokenRepository.findByToken(token)
                .orElseThrow(() -> new AppException(ErrorCode.INVALID_TOKEN));

        if (vToken.getVerified() || vToken.isExpired()) {
            throw new AppException(ErrorCode.INVALID_TOKEN);
        }

        // 2. Chỉ cho phép set username với token VERIFY_ADMIN_CREATE
        if (vToken.getPurpose() != EmailVTokenPurpose.VERIFY_ADMIN_CREATE) {
            throw new AppException(ErrorCode.INVALID_TOKEN);
        }

        // 3. Kiểm tra username đã tồn tại chưa
        if (accountRepository.existsAccountByUserName(request.getUserName())) {
            throw new AppException(ErrorCode.USERNAME_ALREADY_EXISTS, "userName");
        }

        // 4. Lấy account và set username
        Account account = vToken.getAccount();
        account.setUserName(request.getUserName());

        accountRepository.save(account);

        log.info("Username đã được set cho tài khoản: {}", account.getEmail());
    }

    @Override
    public List<AccountResponse> getAllAccountsSimple() {
        return accountRepository.findAll()
                .stream()
                .map(accountMapper::toAccountResponse)
                .toList();
    }
    @Override
    public AccountResponse updateMyBankInfo(UpdateBankInfoRequest request) {

        String userName = SecurityContextHolder.getContext().getAuthentication().getName();

        Account account = accountRepository.findAccountByUserName(userName)
                .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

        account.setBankAccountNumber(request.getBankAccountNumber());
        account.setBankName(request.getBankName());
        account.setBankCode(request.getBankCode());

        account = accountRepository.save(account);

        return accountMapper.toAccountResponse(account);
    }

}