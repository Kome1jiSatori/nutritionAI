package com.nutrition.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.codec.ClientCodecConfigurer;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
@RequiredArgsConstructor
public class WebClientAutoConfiguration {
    private final WebClient.Builder builder;

    private final DifyConfig difyConfig;

    @Bean
    public WebClient webClient() {
        return builder
                .defaultHeader("Authorization", "Bearer " + difyConfig.apiKey)
                .defaultHeader("Content-Type", "application/json")
                .defaultHeader("Accept", "text/event-stream")
                .codecs(this::configureCodecs)
                .build();
    }
    
    private void configureCodecs(ClientCodecConfigurer configurer) {
        configurer.defaultCodecs().maxInMemorySize(1024 * 1024); // 1MB
    }
}
