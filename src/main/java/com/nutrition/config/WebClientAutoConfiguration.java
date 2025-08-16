package com.nutrition.config;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.codec.ClientCodecConfigurer;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
public class WebClientAutoConfiguration {

    private final WebClient.Builder builder = WebClient.builder();

    @Autowired
    private DifyConfig difyConfig;

    @Bean
    public WebClient webClient() {
        return builder
                .baseUrl(difyConfig.baseUrl + difyConfig.endpoint)
                .defaultHeader("Content-Type", "application/json")
                .defaultHeader("Accept", "text/event-stream")
                .codecs(this::configureCodecs)
                .build();
    }
    
    private void configureCodecs(ClientCodecConfigurer configurer) {
        configurer.defaultCodecs().maxInMemorySize(1024 * 1024); // 1MB
    }
}
