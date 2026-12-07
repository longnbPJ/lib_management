package com.along.library.dto.request;

import lombok.Data;

@Data
public class SetPasswordRequestN {
    private String token;
    private String password;
}
