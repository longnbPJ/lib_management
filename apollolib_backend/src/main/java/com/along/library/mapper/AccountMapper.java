package com.along.library.mapper;

import com.along.library.dto.request.*;
import com.along.library.dto.request.*;
import com.along.library.dto.response.AccountResponse;
import com.along.library.entity.account.Account;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;

@Mapper(
        componentModel = "spring",
        nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE
)
public interface AccountMapper {

    @Mapping(source = "password", target = "passwordHash")
    Account toAccount(AccountCreateRequest request);

    @Mapping(target = "userName", ignore = true)
    @Mapping(target = "fullName", ignore = true)
    @Mapping(target = "address", ignore = true)
    @Mapping(target = "passwordHash", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "accountId", ignore = true)
    Account toCreateAccountFromAdmin(AccountAdminRequest request);

    @Mapping(target = "userName", ignore = true)
    @Mapping(target = "fullName", ignore = true)
    @Mapping(target = "address", ignore = true)
    @Mapping(target = "passwordHash", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "accountId", ignore = true)
    Account toCreateAccountFromLibrarian(AccountLibrarianRequest request);

    @Mapping(target = "email", ignore = true)
    @Mapping(target = "phone", ignore = true)
    @Mapping(target = "userName", ignore = true)
    @Mapping(target = "fullName", ignore = true)
    @Mapping(target = "address", ignore = true)
    @Mapping(target = "passwordHash", ignore = true)
    void updateAccountFromAdmin(AccountAdminRequest request, @MappingTarget Account account);

    @Mapping(target = "email", ignore = true)
    void updateAccount(AccountUpdateRequest request, @MappingTarget Account account);
    @Mapping(target = "bankAccountNumber", source = "bankAccountNumber")
    @Mapping(target = "bankName", source = "bankName")
    @Mapping(target = "bankCode", source = "bankCode")
    AccountResponse toAccountResponse(Account account);
    void updateBankInfo(UpdateBankInfoRequest request, @MappingTarget Account account);

}
