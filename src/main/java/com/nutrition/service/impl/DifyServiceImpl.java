package com.nutrition.service.impl;

import com.alibaba.fastjson.JSON;
import com.nutrition.common.BaseContext;
import com.nutrition.config.DifyConfig;
import com.nutrition.constants.CommonConstants;
import com.nutrition.dto.DifyRequestBody;
import com.nutrition.dto.DifyStreamResponse;
import com.nutrition.entity.UserProfile;
import com.nutrition.enums.Allergy;
import com.nutrition.enums.SpecialPopulation;
import com.nutrition.repository.UserProfileRepository;
import com.nutrition.service.DifyService;
import com.nutrition.constants.RecipeConstants;
import io.micrometer.common.util.StringUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class DifyServiceImpl implements DifyService {

    private final DifyConfig config;

    private final WebClient webClient;

    private final UserProfileRepository userProfileRepository;

    @Override
    public Flux<DifyStreamResponse> recipe(String query, String conversationId, String userName) {

        DifyRequestBody body = new DifyRequestBody();

        Long userId = BaseContext.getCurrentId();

        Optional<UserProfile> userProfileOptional = userProfileRepository.findByUserId(userId);
        if(userProfileOptional.isEmpty()) {
            throw new RuntimeException("用户信息未找到，请先完善个人资料");
        }
        UserProfile profile = userProfileOptional.get();

        String allergies = String.join(",", profile.getAllergies().stream().map(Allergy::getDisplayName).toList());
        String specialPopulations = String.join(",", profile.getSpecialPopulation().stream().map(SpecialPopulation::getDisplayName).toList());

        Map<String, Object> inputs = Map.of(
                RecipeConstants.QUERY, query,
                RecipeConstants.AGE, profile.getAge(),
                RecipeConstants.ACTIVITY_LEVEL, profile.getActivityLevel().getDisplayName(),
                RecipeConstants.ALLERGIES, allergies,
                RecipeConstants.GENDER, profile.getGender().getDisplayName(),
                RecipeConstants.HEIGHT, profile.getHeight(),
                RecipeConstants.WEIGHT, profile.getWeight(),
                RecipeConstants.CORE_DEMAND, profile.getCoreDemand().getDisplayName(),
                RecipeConstants.SPECIAL_POPULATION, specialPopulations
        );

        body.setUser(userName);
        body.setInputs(inputs);
        body.setResponseMode(CommonConstants.STREAM_MODE);

        if (StringUtils.isNotEmpty(conversationId)) {
            body.setConversationId(conversationId);
        }

        String requestBody = JSON.toJSONString(body);
        
        // 使用webclient发送post请求
        return webClient.post()
                .header("Authorization", "Bearer " + config.getTestApiKey())
                .contentType(MediaType.APPLICATION_JSON)
                .accept(MediaType.TEXT_EVENT_STREAM)
                .bodyValue(requestBody)
                .retrieve()
                .onStatus(status -> status.isError(), response -> {
                    log.error("Dify API请求失败，状态码: {}", response.statusCode());
                    return response.bodyToMono(String.class)
                            .flatMap(myBody -> {
                                log.error("错误响应体: {}", myBody);
                                return response.createException();
                            });
                })
                .bodyToFlux(String.class)
                .filter(line -> !line.trim().isEmpty())
                .map(this::parseStreamResponse)
                .filter(this::shouldInclude)
                .doOnNext(response -> {
                    log.debug("解析后的响应: event={}, data={}",
                            response.getEvent(), response.getData());
                })
                .doOnError(error -> {
                    log.error("流式响应处理错误", error);
                });
    }

    @Override
    public void stopWorkflow(String userName, String taskId) {
        try{
            String stopEndpoint = config.baseUrl + "workflows/" + taskId + "/stop";
            HttpClient client = HttpClient.newHttpClient();
            String json = "{ \"User\": \"" + userName + "\" }";
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(stopEndpoint))
                    .header("Content-Type", "application/json")
                    .header("Authorization", "Bearer " + config.getRecipeApiKey())
                    .POST(HttpRequest.BodyPublishers.ofString(json))
                    .build();
            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            System.out.println(response.body());
        }catch (Exception e) {
            log.error("停止工作流失败: {}", e.getMessage());
            throw new RuntimeException("停止工作流失败", e);
        }
    }

    @Override
    public void uploadPicture(MultipartFile file) {

    }

    @Override
    public Flux<DifyStreamResponse> recognizePicture(String query, Object o, String userName) {
        return null;
    }

    private DifyStreamResponse parseStreamResponse(String line) {
        try {
            // 处理SSE格式的数据
            if (line.startsWith("data: ")) {
                String jsonData = line.substring(6); // 移除 "data: " 前缀
                if ("[DONE]".equals(jsonData.trim())) {
                    // 流结束标记
                    DifyStreamResponse endResponse = new DifyStreamResponse();
                    endResponse.setEvent("message_end");
                    return endResponse;
                }
                DifyStreamResponse response = JSON.parseObject(jsonData, DifyStreamResponse.class);
                log.debug("解析到事件: {}", response.getEvent());
                return response;
            } else if (line.startsWith("event: ")) {
                // 处理事件类型
                String eventType = line.substring(7);
                DifyStreamResponse eventResponse = new DifyStreamResponse();
                eventResponse.setEvent(eventType);
                log.debug("解析到事件: {}", eventType);
                return eventResponse;
            } else {
                // 尝试直接解析JSON
                DifyStreamResponse response = JSON.parseObject(line, DifyStreamResponse.class);
                log.debug("直接解析到事件: {}", response.getEvent());
                return response;
            }
        } catch (Exception e) {
            log.warn("解析流式响应失败: {}", line, e);
            DifyStreamResponse errorResponse = new DifyStreamResponse();
            errorResponse.setEvent("parse_error");
            return errorResponse;
        }
    }

    private boolean shouldInclude(DifyStreamResponse streamResponse) {
        // 包含workflow_started、workflow_finished、message和message_end事件
        String event = streamResponse.getEvent();
        return event.equals("workflow_started") 
                || event.equals("workflow_finished")
                || event.equals("message")
                || event.equals("message_end")
                || event.equals("text_chunk");
    }
}
