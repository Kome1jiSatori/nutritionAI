package com.nutrition.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "dify")
@Data
public class DifyConfig {
    public String apiKey;

    public String baseUrl;

    public String recipeEndpoint;

    public String pictureEndpoint;
}
