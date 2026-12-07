package com.along.library.dto.response;

import com.along.library.entity.account.AccountStatus;
import com.along.library.entity.Role;
import lombok.*;
import lombok.experimental.FieldDefaults;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
public class AccountResponse {
    Integer accountId;
    String userName;
    String fullName;
    String email;
    String phone;
    String address;
    BigDecimal usedBalance;
    Role role;
    String avatar;
    AccountStatus status;
    LocalDateTime createdAt;
    String bankAccountNumber;
    String bankName;
    String bankCode;
}