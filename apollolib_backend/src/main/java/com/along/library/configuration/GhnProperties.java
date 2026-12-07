package com.along.library.configuration;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "ghn")
@Data
public class GhnProperties {
    private String baseUrl;
    private String token;
    private String shopId;
    private Integer fromDistrictId;
    private String fromWardCode;
}
