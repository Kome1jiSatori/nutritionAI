package com.nutrition.controller;

import com.nutrition.dto.DifyStreamResponse;
import com.nutrition.service.DifyService;
import com.nutrition.service.UserService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import reactor.core.publisher.Flux;

import static com.nutrition.common.BaseContext.taskIdThreadLocal;

@RestController
@RequestMapping("/chat")
@RequiredArgsConstructor
@Slf4j
public class ChatController {

    private final DifyService difyService;

    private final UserService userService;

    @GetMapping(value = "/recipe", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<DifyStreamResponse> generateRecipe(@RequestParam String query, @RequestParam(required = false) String conversationId) throws Exception {
        String userName = userService.getCurrentUsername();
        if (userName == null) {
            throw new Exception("用户未登录或未提供用户名");
        }
        
        log.info("开始生成食谱，用户: {}, 查询: {}, 会话ID: {}", userName, query, conversationId);
        
        return difyService.recipe(query, conversationId, userName)
                .doOnNext(response -> {
                    log.info("流式结果：event={}, data={}",
                            response.getEvent(), response.getData());
                    
                    if (response.getEvent() == null) {
                        log.info("收到空事件响应");
                    } else if (response.getEvent().equals("workflow_finished")) {
                        log.info("进入workflow_finished阶段");
                        if (response.getData() != null && response.getData().getOutputs() != null) {
                            String answer = response.getData().getOutputs().getText();
                            log.info("完整答案: {}", answer);
                        }
                    }
                    else if (response.getEvent().equals("text_chunk")) {
                        taskIdThreadLocal.set(response.getTaskId());
                    }
                })
                .doOnError(error -> {
                    log.error("流式响应处理错误", error);
                })
                .doOnComplete(() -> {
                    log.info("流式响应完成");
                });
    }

    @PostMapping("/stop")
    public ResponseEntity stop(){
        String userName = userService.getCurrentUsername();
        String taskId = taskIdThreadLocal.get();
        difyService.stopWorkflow(userName, taskId);
        return ResponseEntity.ok("停止生成食谱请求已接收，用户: " + userName);
    }

    @PostMapping("/upload")
    public Flux<DifyStreamResponse> upload(@RequestParam("image") MultipartFile file) throws Exception {
        String userName = userService.getCurrentUsername();
        if (userName == null) {
            throw new Exception("用户未登录或未提供用户名");
        }
        
        log.info("开始图片识别，用户: {}, 文件名: {}", userName, file.getOriginalFilename());
        
        return difyService.uploadPicture(file, userName)
                .doOnNext(response -> {
                    log.info("图片识别流式结果：event={}, data={}",
                            response.getEvent(), response.getData());
                    
                    if (response.getEvent() == null) {
                        log.info("收到空事件响应");
                    } else if (response.getEvent().equals("workflow_finished")) {
                        log.info("进入workflow_finished阶段");
                        if (response.getData() != null && response.getData().getOutputs() != null) {
                            String answer = response.getData().getOutputs().getText();
                            log.info("完整答案: {}", answer);
                        }
                    }
                    else if (response.getEvent().equals("text_chunk")) {
                        taskIdThreadLocal.set(response.getTaskId());
                    }
                })
                .doOnError(error -> {
                    log.error("图片识别流式响应处理错误", error);
                })
                .doOnComplete(() -> {
                    log.info("图片识别流式响应完成");
                });
    }


}
