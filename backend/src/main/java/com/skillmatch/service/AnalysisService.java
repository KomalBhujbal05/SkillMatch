package com.skillmatch.service;

import com.skillmatch.ai.LlmClient;
import com.skillmatch.dto.*;
import com.skillmatch.exception.AnalysisException;
import jakarta.validation.Validator;
import java.util.*;
import java.util.regex.Pattern;
import static com.skillmatch.exception.AnalysisException.Kind.*;

public class AnalysisService {
    public static final String DISCLAIMER = "This is an AI-assisted comparison of supplied text, not an official ATS score, hiring recommendation, or guarantee of selection.";
    private static final Pattern WHITESPACE = Pattern.compile("(?U)\\s+");
    private final LlmClient client;
    private final Validator validator;
    private final CoverageCalculator calculator = new CoverageCalculator();
    private final String mode;
    private final AnalysisRequest sample;

    public AnalysisService(LlmClient client, Validator validator, String mode, AnalysisRequest sample) {
        this.client = client;
        this.validator = validator;
        this.mode = mode;
        this.sample = sample;
    }

    public String mode() {
        return mode;
    }

    public AnalysisResponse analyze(AnalysisRequest request) {
        if (mode.equals("live") && !Boolean.TRUE.equals(request.consent())) {
            throw new AnalysisException(CONSENT_REQUIRED);
        }
        AnalysisRequest input = mode.equals("demo") ? sample : request;
        ModelAnalysis model = client.analyze(input);
        if (model == null || !validator.validate(model).isEmpty()) {
            throw new AnalysisException(AI_INVALID_RESPONSE);
        }

        Set<String> names = new HashSet<>();
        String jd = normalize(input.jobDescription());
        String resume = normalize(input.resumeText());
        for (Requirement row : model.requirements()) {
            boolean missing = row.status() == Requirement.Status.NOT_EVIDENCED;
            String evidence = row.resumeEvidence();
            if (!names.add(normalize(row.name())) || !jd.contains(normalize(row.jdEvidence()))
                    || (missing && evidence != null)
                    || (!missing && (evidence == null || evidence.isBlank() || !resume.contains(normalize(evidence))))) {
                throw new AnalysisException(AI_INVALID_RESPONSE);
            }
        }

        String summary = model.summary();
        if (model.requirements().size() == 30) {
            summary += " This report is limited to 30 requirements and may omit others from the job description.";
        }
        var plan = model.learningPlan().stream().sorted(Comparator.comparing(LearningAction::priority)).toList();
        return new AnalysisResponse(mode, input.targetRole(), calculator.calculate(model.requirements()),
                summary, List.copyOf(model.requirements()), plan, List.copyOf(model.resumeSuggestions()),
                List.copyOf(model.interviewQuestions()), DISCLAIMER);
    }

    private static String normalize(String text) {
        return WHITESPACE.matcher(text).replaceAll(" ").strip().toLowerCase(Locale.ROOT);
    }
}
