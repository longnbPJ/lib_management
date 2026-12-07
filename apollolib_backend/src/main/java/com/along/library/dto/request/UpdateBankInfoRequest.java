package com.along.library.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateBankInfoRequest {

    @NotBlank(message = "BANK_ACCOUNT_NUMBER_REQUIRED")
    @Pattern(regexp = "^[0-9]+$", message = "BANK_ACCOUNT_NUMBER_INVALID_FORMAT")
    @Size(min = 6, max = 20, message = "BANK_ACCOUNT_NUMBER_INVALID_FORMAT")
    private String bankAccountNumber;

    @NotBlank(message = "BANK_NAME_REQUIRED")
    @Size(min = 2, max = 100, message = "BANK_NAME_INVALID")
    private String bankName;

    private String bankCode;
}
