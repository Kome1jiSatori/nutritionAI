package com.nutrition.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "dify")
@Data
public class DifyConfig {
    public String recipeApiKey;

    public String testApiKey;

    public String baseUrl;

    public String endpoint;

    public String pictureApiKey;

}
