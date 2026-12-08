package com.skillmatch.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.util.List;

public record ModelAnalysis(
        @NotBlank @Size(max = 1200) String summary,
        @NotNull @Size(max = 30) List<@NotNull @Valid Requirement> requirements,
        @NotNull @Size(max = 5) List<@NotNull @Valid LearningAction> learningPlan,
        @NotNull @Size(max = 4) List<@NotNull @Valid ResumeSuggestion> resumeSuggestions,
        @NotNull @Size(max = 6) List<@NotNull @Valid InterviewQuestion> interviewQuestions) {
    public record ResumeSuggestion(
            @NotBlank @Size(max = 500) String suggestion,
            @NotBlank @Size(max = 500) String reason) {}
    public record InterviewQuestion(
            @NotBlank @Size(max = 500) String question,
            @NotBlank @Size(max = 500) String hint) {}
}
