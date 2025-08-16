package com.nutrition.service;

import com.nutrition.dto.DifyStreamResponse;
import org.springframework.web.multipart.MultipartFile;
import reactor.core.publisher.Flux;

public interface DifyService {
    Flux<DifyStreamResponse> recipe(String query, String conversationId, String userName);

    void stopWorkflow(String userName, String taskId);

    void uploadPicture(MultipartFile file);

    Flux<DifyStreamResponse> recognizePicture(String query, Object o, String userName);
}
