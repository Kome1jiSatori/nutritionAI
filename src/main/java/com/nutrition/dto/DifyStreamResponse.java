package com.nutrition.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Data;

import java.io.Serializable;

@Data
public class DifyStreamResponse implements Serializable {
    /**
     * 不同模式下的事件类型.
     */
    private String event;

    /**
     * agent_thought id.
     */
    @JsonProperty("workflow_run_id")
    private String workflowRunId;

    /**
     * 任务ID.
     */
    @JsonProperty("task_id")
    private String taskId;

    /**
     * 消息唯一ID.
     */
    private String message_id;

    /**
     * LLM 返回文本块内容.
     */
    private String answer;

    /**
     * 创建时间戳.
     */
    private Long created_at;

    /**
     * 会话 ID.
     */
    private String conversation_id;

    private StreamResponseData data;

    @Data
    public static class StreamResponseData implements Serializable {
        private String id;
        @JsonProperty("workflow_id")
        private String workflowId;
        private String status;
        @JsonProperty("created_at")
        private Long createdAt;
        @JsonProperty("finished_at")
        private Long finishedAt;
        private OutputsData outputs;
    }

    @Data
    public static class OutputsData implements Serializable {
        private String answer;
    }


}
