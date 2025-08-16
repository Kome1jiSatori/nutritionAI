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
                .header("Authorization", "Bearer " + config.getRecipeApiKey())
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
    public Flux<DifyStreamResponse> uploadPicture(MultipartFile file, String userName) {
        try {
            // 第一步：上传图片到文件服务
            log.info("开始上传图片: {}", file.getOriginalFilename());
            String fileId = uploadFileToServer(file, userName);
            log.info("图片上传成功，文件ID: {}", fileId);
            
            // 第二步：使用文件ID调用图片识别工作流
            log.info("开始调用图片识别工作流，文件ID: {}", fileId);
            return callImageRecognitionWorkflow(fileId, userName);
            
        } catch (Exception e) {
            log.error("图片识别失败", e);
            return Flux.error(e);
        }
    }
    
    /**
     * 上传图片到文件服务
     */
    private String uploadFileToServer(MultipartFile file, String userName) throws Exception {
        try {
            // 直接使用正确的URL，避免重定向问题
            String uploadUrl = "http://117.72.171.202/v1/files/upload";
            log.info("上传文件到URL: {}", uploadUrl);
            
            // 使用HttpClient发送multipart/form-data请求
            HttpClient client = HttpClient.newHttpClient();
            
            // 生成唯一的boundary
            String boundary = "----WebKitFormBoundary" + System.currentTimeMillis();
            
            // 构建multipart body
            byte[] boundaryBytes = ("--" + boundary + "\r\n").getBytes();
            byte[] fileHeaderBytes = ("Content-Disposition: form-data; name=\"file\"; filename=\"" + file.getOriginalFilename() + "\"; type=" + file.getContentType() + "\r\nContent-Type: " + file.getContentType() + "\r\n\r\n").getBytes();
            byte[] fileBytes = file.getBytes();
            byte[] userHeaderBytes = ("\r\n--" + boundary + "\r\nContent-Disposition: form-data; name=\"user\"\r\n\r\n").getBytes();
            byte[] userBytes = userName.getBytes();
            byte[] endBoundaryBytes = ("\r\n--" + boundary + "--\r\n").getBytes();
            
            // 计算总长度并创建完整的multipart body
            int totalLength = boundaryBytes.length + fileHeaderBytes.length + fileBytes.length + 
                             userHeaderBytes.length + userBytes.length + endBoundaryBytes.length;
            
            byte[] completeBody = new byte[totalLength];
            int offset = 0;
            
            System.arraycopy(boundaryBytes, 0, completeBody, offset, boundaryBytes.length);
            offset += boundaryBytes.length;
            
            System.arraycopy(fileHeaderBytes, 0, completeBody, offset, fileHeaderBytes.length);
            offset += fileHeaderBytes.length;
            
            System.arraycopy(fileBytes, 0, completeBody, offset, fileBytes.length);
            offset += fileBytes.length;
            
            System.arraycopy(userHeaderBytes, 0, completeBody, offset, userHeaderBytes.length);
            offset += userHeaderBytes.length;
            
            System.arraycopy(userBytes, 0, completeBody, offset, userBytes.length);
            offset += userBytes.length;
            
            System.arraycopy(endBoundaryBytes, 0, completeBody, offset, endBoundaryBytes.length);
            
            // 发送HTTP请求
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(uploadUrl))
                    .header("Authorization", "Bearer " + config.getPictureApiKey())
                    .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                    .POST(HttpRequest.BodyPublishers.ofByteArray(completeBody))
                    .build();
            
            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
            
            log.info("文件上传响应状态码: {}", response.statusCode());
            
            // 检查响应状态码
            if (response.statusCode() >= 200 && response.statusCode() < 300) {
                // 成功状态码
                String responseBody = response.body();
                log.info("文件上传响应: {}", responseBody);
                
                // 使用FastJSON解析响应
                Map<String, Object> responseMap = JSON.parseObject(responseBody, Map.class);
                String fileId = (String) responseMap.get("id");
                
                if (fileId == null) {
                    throw new RuntimeException("文件上传响应中未找到文件ID");
                }
                
                return fileId;
            } else {
                // 处理错误状态码
                String responseBody = response.body();
                log.error("文件上传失败，状态码: {}, 响应: {}", response.statusCode(), responseBody);
                throw new RuntimeException("文件上传失败，状态码: " + response.statusCode() + ", 响应: " + responseBody);
            }
            
        } catch (Exception e) {
            log.error("文件上传失败", e);
            throw new RuntimeException("文件上传失败: " + e.getMessage(), e);
        }
    }
    

    
    /**
     * 调用图片识别工作流
     */
    private Flux<DifyStreamResponse> callImageRecognitionWorkflow(String fileId, String userName) {
        try {
            // 构建请求体
            DifyRequestBody body = new DifyRequestBody();
            
            // 构建inputs，包含图片信息
            // 根据curl示例，图片应该是一个数组格式
            Map<String, Object> imageInput = Map.of(
                "transfer_method", "local_file",
                "upload_file_id", fileId,
                "type", "image"
            );
            
            // 图片输入应该是一个数组，包含一个图片对象
            Map<String, Object> inputs = Map.of(
                "a", new Object[]{imageInput}  // 工作流中定义的变量名是"a"，且应该是数组格式
            );
            
            body.setUser(userName);
            body.setInputs(inputs);
            body.setResponseMode(CommonConstants.STREAM_MODE);
            
            String requestBody = JSON.toJSONString(body);
            log.info("图片识别工作流请求体: {}", requestBody);
            log.info("图片识别工作流URL: http://117.72.171.202/v1/workflows/run");
            log.info("图片识别API密钥: {}", config.getPictureApiKey().substring(0, 10) + "...");
            
            // 使用webclient发送post请求到图片识别工作流
            return webClient.post()
                    .uri("http://117.72.171.202/v1/workflows/run")  // 使用指定的图片识别工作流地址
                    .header("Authorization", "Bearer " + config.getPictureApiKey())
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.TEXT_EVENT_STREAM)
                    .bodyValue(requestBody)
                    .retrieve()
                    .onStatus(status -> status.isError(), response -> {
                        log.error("图片识别工作流API请求失败，状态码: {}", response.statusCode());
                        return response.bodyToMono(String.class)
                                .flatMap(myBody -> {
                                    log.error("错误响应体: {}", myBody);
                                    log.error("请求体: {}", requestBody);
                                    log.error("请求头: Authorization=Bearer {}, Content-Type=application/json", 
                                            config.getPictureApiKey().substring(0, 10) + "...");
                                    return response.createException();
                                });
                    })
                    .bodyToFlux(String.class)
                    .filter(line -> !line.trim().isEmpty())
                    .map(this::parseStreamResponse)
                    .filter(this::shouldInclude)
                    .doOnNext(response -> {
                        log.debug("图片识别解析后的响应: event={}, data={}",
                                response.getEvent(), response.getData());
                    })
                    .doOnError(error -> {
                        log.error("图片识别流式响应处理错误", error);
                    });
                    
        } catch (Exception e) {
            log.error("调用图片识别工作流失败", e);
            return Flux.error(e);
        }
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
