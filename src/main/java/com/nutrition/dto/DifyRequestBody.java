package com.nutrition.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.util.Map;

@Data
public class DifyRequestBody {
    private Map<String, Object> inputs;

    @JsonProperty("response_mode")
    private String responseMode;

    private String user;

    @JsonProperty("conversation_id")
    private String conversationId;
}
