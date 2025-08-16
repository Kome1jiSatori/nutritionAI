package com.nutrition.dto;

import com.alibaba.fastjson.annotation.JSONField;
import lombok.Data;

import java.io.Serializable;
import java.util.Map;

@Data
public class DifyStreamResponse implements Serializable {
    /**
     * 不同模式下的事件类型.
     */
    private String event;

    /**
     * agent_thought id.
     */
    @JSONField(name = "workflow_run_id")
    private String workflowRunId;
    /** 
     * 任务ID.
     */
    @JSONField(name = "task_id")
    private String taskId;

    private StreamResponseData data;

    @Data
    public static class StreamResponseData implements Serializable {
        private String id;

        private String text;

        @JSONField(name = "node_id")
        private String nodeId;

        @JSONField(name = "node_type")
        private String nodeType;

        @JSONField(name = "workflow_id")
        private String workflowId;

        private String title;

        private String index;

        @JSONField(name = "predecessor_node_id")
        private String predecessorNodeId;

        private Map<String, Object> inputs;

        private String status;

        @JSONField(name = "created_at")
        private Long createdAt;

        @JSONField(name = "finished_at")
        private Long finishedAt;

        private String error;

        private OutputsData outputs;

        @JSONField(name = "total_tokens")
        private Long totalTokens;

        @JSONField(name = "total_steps")
        private Long totalSteps;
    }

    @Data
    public static class OutputsData implements Serializable {
        private String text;
    }


}
