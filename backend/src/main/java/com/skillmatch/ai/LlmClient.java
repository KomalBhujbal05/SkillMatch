package com.skillmatch.ai;

import com.skillmatch.dto.AnalysisRequest;
import com.skillmatch.dto.ModelAnalysis;

public interface LlmClient {
    ModelAnalysis analyze(AnalysisRequest input);
}
