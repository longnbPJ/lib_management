package com.along.library.service.Auth;

import com.along.library.dto.request.AccountCreateRequest;
import com.along.library.dto.request.LoginRequest;
import com.nimbusds.jose.JOSEException;
import com.along.library.dto.request.*;
import com.along.library.dto.response.AccountResponse;
import com.along.library.dto.response.AuthResponse;
import com.along.library.entity.account.Account;
import com.along.library.entity.account.AccountStatus;
import com.along.library.exception.AppException;
import com.along.library.exception.ErrorCode;
import com.along.library.mapper.AccountMapper;
import com.along.library.repository.AccountRepository;
import com.along.library.service.email.EmailVService;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.experimental.NonFinal;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.ParseException;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
@FieldDefaults(level = lombok.AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class AuthService {

    AccountRepository accountRepository;
    AccountMapper accountMapper;
    PasswordEncoder passwordEncoder;
    JwtService jwtService;
    EmailVService emailVService;

    @NonFinal
    @Value("${jwt.valid-duration}")
    protected long VALID_DURATION;

    @NonFinal
    @Value("${jwt.refreshable-duration}")
    protected long REFRESHABLE_DURATION;

    static final Map<String, Boolean> revokedTokens = new ConcurrentHashMap<>();

    @Transactional
    public void register(AccountCreateRequest request) {
        // Kiểm tra username, email, phone trùng
        if (accountRepository.existsAccountByUserName(request.getUserName())) {
            throw new AppException(ErrorCode.USERNAME_ALREADY_EXISTS);
        }
        if (request.getEmail() != null && !request.getEmail().isEmpty()
                && accountRepository.existsAccountByEmail(request.getEmail())) {
            throw new AppException(ErrorCode.EMAIL_ALREADY_EXISTS);
        }
        if (request.getPhone() != null && !request.getPhone().isEmpty()
                && accountRepository.existsAccountByPhone(request.getPhone())) {
            throw new AppException(ErrorCode.PHONE_ALREADY_EXISTS);
        }

        // Tạo account mới ở trạng thái inactive
        Account account = accountMapper.toAccount(request);
        account.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        account.setStatus(AccountStatus.inactive);
        accountRepository.save(account);

        // Gửi email xác thực
        emailVService.sendVerifyRegister(account);

        log.info("Đăng ký thành công, kiểm tra email để xác thực: {}", account.getUserName());
    }


    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String input = request.getUserName();
        Optional<Account> accountOptional;

        if (input.contains("@")) {
            accountOptional = accountRepository.findAccountByEmail(input);
        } else {
            accountOptional = accountRepository.findAccountByUserName(input);
        }

        Account account = accountOptional.orElseThrow(() ->
                new AppException(ErrorCode.USER_NOT_EXISTED, "userName")
        );

        // Kiểm tra trạng thái account
        if (account.getStatus() == AccountStatus.inactive) {
            throw new AppException(ErrorCode.EMAIL_NOT_VERIFIED, "userName");
        }
        if (account.getStatus() == AccountStatus.banned) {
            throw new AppException(ErrorCode.ACCOUNT_NOT_ACTIVE, "userName");
        }

        if (!passwordEncoder.matches(request.getPassword(), account.getPasswordHash())) {
            // Gán lỗi cho cả 2 field
            throw new AppException(ErrorCode.INVALID_CREDENTIALS, "userName,password");
        }

        String accessToken = jwtService.generateToken(account, VALID_DURATION);
        String refreshToken = jwtService.generateToken(account, REFRESHABLE_DURATION);
        AccountResponse accountResponse = accountMapper.toAccountResponse(account);

        return AuthResponse.builder()
                .token(accessToken)
                .refreshToken(refreshToken)
                .account(accountResponse)
                .build();
    }


    /**
     * Logout: thêm token vào danh sách revoked
     */
    public void logout(String token) {
        try {
            jwtService.verifyToken(token);
            revokedTokens.put(token, true);
        } catch (Exception e) {
            throw new AppException(ErrorCode.INVALID_TOKEN);
        }
    }

    /**
     * Refresh token
     */
    public AuthResponse refreshToken(String refreshToken) throws ParseException, JOSEException {
        if (revokedTokens.containsKey(refreshToken)) {
            throw new AppException(ErrorCode.INVALID_TOKEN);
        }

        try {
            var signedJWT = jwtService.verifyToken(refreshToken);
            var username = signedJWT.getJWTClaimsSet().getSubject();

            Account account = accountRepository.findAccountByUserName(username)
                    .orElseThrow(() -> new AppException(ErrorCode.USER_NOT_EXISTED));

            String newAccessToken = jwtService.generateToken(account, VALID_DURATION);
            AccountResponse accountResponse = accountMapper.toAccountResponse(account);

            return AuthResponse.builder()
                    .token(newAccessToken)
                    .refreshToken(refreshToken)
                    .account(accountResponse)
                    .build();
        } catch (Exception e) {
            throw new AppException(ErrorCode.INVALID_TOKEN);
        }
    }

    /**
     * Introspect token
     */
    public void introspect(String token) {
        if (revokedTokens.containsKey(token)) {
            throw new AppException(ErrorCode.INVALID_TOKEN);
        }

        try {
            jwtService.verifyToken(token);
        } catch (Exception e) {
            throw new AppException(ErrorCode.INVALID_TOKEN);
        }
    }
}
