package com.skillmatch;

import com.skillmatch.ai.LlmClient;
import com.skillmatch.config.AnalyzeBodyLimit;
import com.skillmatch.controller.AnalysisController;
import com.skillmatch.dto.*;
import com.skillmatch.dto.Requirement.*;
import com.skillmatch.exception.*;
import com.skillmatch.service.AnalysisService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.validation.Validation;
import jakarta.validation.ValidatorFactory;
import org.junit.jupiter.api.*;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.validation.beanvalidation.SpringValidatorAdapter;
import java.util.List;

import static com.skillmatch.exception.AnalysisException.Kind.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

class AnalysisApiTest {
    private static final ObjectMapper JSON = new ObjectMapper();
    private static final String RESUME = "  Built Java and Azure projects.\n\t Wrote tests for the APIs.  ";
    private static final String JD = "Required: one of AWS, Azure or GCP. Preferred: Java.";
    private final ValidatorFactory factory = Validation.buildDefaultValidatorFactory();
    private final LlmClient client = mock(LlmClient.class);
    private MockMvc mvc;

    @BeforeEach
    void setup() {
        var service = new AnalysisService(client, factory.getValidator(), "live", null);
        mvc = MockMvcBuilders.standaloneSetup(new AnalysisController(service))
                .setControllerAdvice(new GlobalExceptionHandler()).addFilters(new AnalyzeBodyLimit())
                .setValidator(new SpringValidatorAdapter(factory.getValidator())).build();
    }

    @AfterEach
    void closeValidator() {
        factory.close();
    }

    @Test
    void matchesOneAcceptedAlternativeAndNormalizesQuotedWhitespace() throws Exception {
        when(client.analyze(any())).thenReturn(model(
                new Requirement("Cloud", Importance.REQUIRED, Status.MATCHED,
                        "AWS, Azure or GCP", "PROJECTS. wrote tests", "Explain a cloud deployment."),
                new Requirement("Java", Importance.PREFERRED, Status.MATCHED, "Java", "Java", "Review Java.")));
        analyze(new AnalysisRequest(RESUME, JD, " Engineer ", true))
                .andExpect(status().isOk()).andExpect(jsonPath("$.mode").value("live"))
                .andExpect(jsonPath("$.targetRole").value("Engineer"))
                .andExpect(jsonPath("$.coverage.score").value(100))
                .andExpect(jsonPath("$.coverage.requiredTotal").value(1));
    }

    @Test
    void validatesInputsAndConsentBeforeAnyProviderCall() throws Exception {
        analyze(new AnalysisRequest("short", JD, null, true)).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fields[0]").value("resumeText"));
        analyze(new AnalysisRequest("x".repeat(12001), JD, null, true)).andExpect(status().isBadRequest());
        analyze(new AnalysisRequest(RESUME, JD, "x".repeat(101), true)).andExpect(status().isBadRequest());
        analyze(new AnalysisRequest(RESUME, JD, null, null)).andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("CONSENT_REQUIRED"));
        verifyNoInteractions(client);
    }

    @Test
    void rejectsOversizedBody() throws Exception {
        mvc.perform(post("/api/analyze").servletPath("/api/analyze").contentType("application/json")
                .content("x".repeat(150001))).andExpect(status().isPayloadTooLarge())
                .andExpect(jsonPath("$.code").value("PAYLOAD_TOO_LARGE"));
        verifyNoInteractions(client);
    }

    @Test
    void rejectsFabricatedEvidenceAndDuplicateRequirements() throws Exception {
        when(client.analyze(any())).thenReturn(model(new Requirement("Cloud", Importance.REQUIRED,
                Status.MATCHED, "AWS", "invented quote", "Practice")), model(
                new Requirement("Cloud Platform", Importance.REQUIRED, Status.MATCHED, "AWS", "Azure", "Practice"),
                new Requirement(" cloud  platform ", Importance.REQUIRED, Status.MATCHED, "AWS", "Azure", "Practice")));
        for (int attempt = 0; attempt < 2; attempt++) {
            analyze(new AnalysisRequest(RESUME, JD, null, true)).andExpect(status().isBadGateway())
                    .andExpect(jsonPath("$.code").value("AI_INVALID_RESPONSE"));
        }
    }

    @Test
    void mapsProviderFailuresAndHealthDoesNotCallProvider() throws Exception {
        mvc.perform(get("/api/health")).andExpect(status().isOk()).andExpect(jsonPath("$.mode").value("live"));
        verifyNoInteractions(client);
        when(client.analyze(any())).thenThrow(new AnalysisException(AI_RATE_LIMIT),
                new AnalysisException(AI_TIMEOUT), new AnalysisException(AI_UNAVAILABLE),
                new AnalysisException(AI_NOT_CONFIGURED), new IllegalStateException("private detail"));
        var input = new AnalysisRequest(RESUME, JD, null, true);
        analyze(input).andExpect(status().isTooManyRequests()).andExpect(jsonPath("$.code").value("AI_RATE_LIMIT"));
        analyze(input).andExpect(status().isServiceUnavailable()).andExpect(jsonPath("$.code").value("AI_TIMEOUT"));
        analyze(input).andExpect(status().isBadGateway()).andExpect(jsonPath("$.code").value("AI_UNAVAILABLE"));
        analyze(input).andExpect(status().isServiceUnavailable()).andExpect(jsonPath("$.code").value("AI_NOT_CONFIGURED"));
        analyze(input).andExpect(status().isInternalServerError()).andExpect(jsonPath("$.code").value("INTERNAL_ERROR"));
    }

    private ResultActions analyze(AnalysisRequest input) throws Exception {
        return mvc.perform(post("/api/analyze").servletPath("/api/analyze").contentType("application/json")
                .content(JSON.writeValueAsBytes(input)));
    }

    private static ModelAnalysis model(Requirement... rows) {
        return new ModelAnalysis("A short comparison.", List.of(rows), List.of(), List.of(), List.of());
    }
}
