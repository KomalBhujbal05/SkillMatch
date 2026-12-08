package com.skillmatch.ai;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.skillmatch.dto.*;
import java.io.IOException;
import java.util.Objects;

public class DemoLlmClient implements LlmClient {
    private final ModelAnalysis fixture;

    public DemoLlmClient(ObjectMapper mapper) throws IOException {
        try (var stream = Objects.requireNonNull(getClass().getResourceAsStream("/demo-analysis.json"))) {
            fixture = mapper.readValue(stream, ModelAnalysis.class);
        }
    }

    @Override
    public ModelAnalysis analyze(AnalysisRequest input) {
        return fixture;
    }
}
