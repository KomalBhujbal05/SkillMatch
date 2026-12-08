package com.skillmatch.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.google.genai.Client;
import com.google.genai.types.HttpOptions;
import com.google.genai.types.HttpRetryOptions;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import com.skillmatch.ai.*;
import com.skillmatch.dto.AnalysisRequest;
import com.skillmatch.exception.AnalysisException;
import com.skillmatch.service.AnalysisService;
import jakarta.validation.Validator;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.core.io.ClassPathResource;
import java.io.IOException;
import static com.skillmatch.exception.AnalysisException.Kind.AI_NOT_CONFIGURED;

@Configuration(proxyBeanMethods = false)
public class AiConfig {
    @Bean
    @Profile("!live")
    AnalysisService demoAnalysis(ObjectMapper mapper, Validator validator) throws IOException {
        try (var input = new ClassPathResource("demo-input.json").getInputStream()) {
            return new AnalysisService(new DemoLlmClient(mapper), validator, "demo",
                    mapper.readValue(input, AnalysisRequest.class));
        }
    }

    @Bean
    @Profile("live")
    @ConditionalOnProperty(name = "spring.ai.model.chat", havingValue = "google-genai")
    Client googleGenAiClient(@Value("${spring.ai.google.genai.api-key}") String apiKey) {
        return Client.builder().apiKey(apiKey).vertexAI(false)
                .httpOptions(HttpOptions.builder().timeout(40_000)
                        .retryOptions(HttpRetryOptions.builder().attempts(1)).build())
                .build();
    }

    @Bean(destroyMethod = "close")
    @ConditionalOnProperty(name = "spring.ai.model.chat", havingValue = "google-genai")
    @Profile("live")
    GeminiLlmClient geminiClient(ChatClient.Builder client, ObjectMapper mapper,
            @Value("${GEMINI_MODEL:}") String model) throws IOException {
        return new GeminiLlmClient(client.build(), mapper, model);
    }

    @Bean
    @Profile("live")
    AnalysisService liveAnalysis(ObjectProvider<GeminiLlmClient> gemini, Validator validator) {
        return new AnalysisService(input -> {
            var client = gemini.getIfAvailable();
            if (client == null) {
                throw new AnalysisException(AI_NOT_CONFIGURED);
            }
            return client.analyze(input);
        }, validator, "live", null);
    }
}
