package com.nutrition.service.impl;

import com.alibaba.fastjson.JSON;
import com.nutrition.common.BaseContext;
import com.nutrition.config.DifyConfig;
import com.nutrition.constants.CommonConstants;
import com.nutrition.dto.DifyRequestBody;
import com.nutrition.dto.DifyStreamResponse;
import com.nutrition.entity.UserProfile;
import com.nutrition.repository.UserProfileRepository;
import com.nutrition.service.DifyService;
import com.nutrition.constants.RecipeConstants;
import io.github.imfangs.dify.client.util.JsonUtils;
import io.micrometer.common.util.StringUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;

import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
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

        Map<String, Object> inputs = Map.of(
                RecipeConstants.QUERY, query,
                RecipeConstants.AGE, profile.getAge(),
                RecipeConstants.ACTIVITY_LEVEL, profile.getActivityLevel(),
                RecipeConstants.ALLERGIES, profile.getAllergies(),
                RecipeConstants.GENDER, profile.getGender(),
                RecipeConstants.HEIGHT, profile.getHeight(),
                RecipeConstants.WEIGHT, profile.getWeight(),
                RecipeConstants.CORE_DEMAND, profile.getCoreDemand(),
                RecipeConstants.SPECIAL_POPULATION, profile.getSpecialPopulation()
        );

        body.setUser(userName);
        body.setInputs(inputs);
        body.setResponseMode(CommonConstants.STREAM_MODE);

        if (StringUtils.isNotEmpty(conversationId)) {
            body.setConversationId(conversationId);
        }
        String url = config.baseUrl + config.recipeEndpoint;

        //2.使用webclient发送post请求
        return webClient.post()
                .uri(url)
                .bodyValue(JSON.toJSONString(body))
                .retrieve()
                .bodyToFlux(DifyStreamResponse.class);
    }

    private boolean shouldInclude(DifyStreamResponse streamResponse) {
        // 示例：只要message节点的数据和message_end节点的数据
        if (streamResponse.getEvent().equals("message")
                || streamResponse.getEvent().equals("message_end")) {
            return true;
        }
        return false;
    }
}
