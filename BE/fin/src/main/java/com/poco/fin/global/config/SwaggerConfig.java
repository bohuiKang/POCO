package com.poco.fin.global.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI openAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("POCO Financial Sandbox API")
                        .description("금융 샌드박스 망 API 문서 (Categories, Merchants, Users, Accounts, Cards, Payments)")
                        .version("v1.0.0"));
    }
}
