package com.nutrition.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
@RequiredArgsConstructor
public class WebClientAutoConfiguration {
    private final WebClient.Builder builder;

    private final DifyConfig difyConfig;

    @Bean
    public WebClient webClient() {
        return builder
                .defaultHeader("Authorization", "Bearer " + difyConfig.apiKey, "Content-Type", "application/json")
                .build();
    }
}
