package com.poco.invest.common.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Data
@Configuration
@ConfigurationProperties(prefix = "kis")
public class KisProperties {
    private String appKey;
    private String appSecret;
    private String baseUrl;
    private String websocketUrl;
}
