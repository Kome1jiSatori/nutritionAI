package com.nutrition.dto;

import com.alibaba.fastjson.annotation.JSONField;
import lombok.Data;

import java.util.Map;

@Data
public class DifyRequestBody {
    private Map<String, Object> inputs;

    @JSONField(name = "response_mode")
    private String responseMode;

    private String user;

    @JSONField(name = "conversation_id")
    private String conversationId;
}
