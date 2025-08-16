package com.nutrition.service;

import com.nutrition.dto.DifyStreamResponse;
import reactor.core.publisher.Flux;

public interface DifyService {
    Flux<DifyStreamResponse> recipe(String query, String conversationId, String userName);
}
