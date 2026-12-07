package com.along.library.service;

import com.along.library.dto.request.*;
import com.along.library.dto.request.*;
import com.along.library.dto.response.AccountResponse;
import com.along.library.entity.account.AccountStatus;
import org.springframework.data.domain.Page;
import org.springframework.security.core.Authentication;
import org.springframework.web.multipart.MultipartFile;
import java.time.LocalDate;
import java.util.List;

public interface AccountService {
    AccountResponse getMyInfo();
    AccountResponse updateAvatar(
            MultipartFile avatarFile,
            Authentication authentication);
    AccountResponse updateMyInfo(AccountUpdateRequest request);
    void changeMyPassword(RequestPassword requestPassword);
    void createAccountByAdmin(AccountAdminRequest request);
    AccountResponse updateAccountByAdmin(AccountAdminRequest request);
    void deleteAccountByAdmin(Integer accountId);
    AccountResponse getAccountById(Integer accountId);
    Page<AccountResponse> getAllAccounts(
            int page,
            int size,
            List<SortField> sort,
            String keyword,
            AccountStatus status,
            Integer roleId,
            LocalDate startDate,
            LocalDate endDate);
    void setPasswordByToken(String token, SetPasswordRequest request);
    void setUsernameByToken(String token, SetUsernameRequest request);
    void createAccountByLibrarian(AccountLibrarianRequest request);
    List<AccountResponse> getAllAccountsByLibrarian();
    List<AccountResponse> getAllAccountsSimple();
    AccountResponse updateMyBankInfo(UpdateBankInfoRequest request);

}
