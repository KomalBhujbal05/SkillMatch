package com.skillmatch.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AnalysisRequest(
        @NotNull @Size(min = 40, max = 12000) String resumeText,
        @NotNull @Size(min = 40, max = 12000) String jobDescription,
        @Size(max = 100) String targetRole,
        Boolean consent) {
    public AnalysisRequest {
        resumeText = clean(resumeText);
        jobDescription = clean(jobDescription);
        targetRole = clean(targetRole);
    }

    private static String clean(String text) {
        return text == null ? null : text.strip();
    }
}
