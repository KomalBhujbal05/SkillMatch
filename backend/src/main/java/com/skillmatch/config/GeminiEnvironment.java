package com.skillmatch.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.Ordered;
import org.springframework.core.env.*;
import org.springframework.util.StringUtils;
import java.util.Map;

/** Enable provider auto-configuration only for a configured live profile. */
public class GeminiEnvironment implements EnvironmentPostProcessor, Ordered {
    @Override
    public int getOrder() {
        return Ordered.LOWEST_PRECEDENCE;
    }

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        if (environment.acceptsProfiles(Profiles.of("live"))
                && StringUtils.hasText(environment.getProperty("GEMINI_API_KEY"))
                && StringUtils.hasText(environment.getProperty("GEMINI_MODEL"))) {
            environment.getPropertySources().addFirst(new MapPropertySource("skillmatchGemini",
                    Map.of("spring.ai.model.chat", "google-genai")));
        }
    }
}
