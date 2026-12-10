package com.skillmatch;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.core.io.ClassPathResource;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("demo")
class DemoIntegrationTest {
    @Autowired MockMvc mvc;

    @Test
    void returnsTheSyntheticFixtureWithoutConsentOrGemini() throws Exception {
        mvc.perform(get("/api/health")).andExpect(status().isOk()).andExpect(jsonPath("$.mode").value("demo"));
        try (var sample = new ClassPathResource("demo-input.json").getInputStream()) {
            mvc.perform(post("/api/analyze").servletPath("/api/analyze").contentType("application/json")
                    .content(sample.readAllBytes())).andExpect(status().isOk())
                    .andExpect(jsonPath("$.mode").value("demo")).andExpect(jsonPath("$.coverage.score").value(50))
                    .andExpect(jsonPath("$.coverage.requiredTotal").value(6))
                    .andExpect(jsonPath("$.requirements.length()").value(7));
        }
    }
}
