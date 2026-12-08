package com.skillmatch.dto;

import java.util.List;
import com.skillmatch.dto.ModelAnalysis.*;

public record AnalysisResponse(
        String mode, String targetRole, Coverage coverage, String summary,
        List<Requirement> requirements, List<LearningAction> learningPlan,
        List<ResumeSuggestion> resumeSuggestions, List<InterviewQuestion> interviewQuestions,
        String disclaimer) {
    public record Coverage(Integer score, int requiredTotal, int matched, int partial, int notEvidenced) {}
}
