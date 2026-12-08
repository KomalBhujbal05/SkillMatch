package com.skillmatch.service;

import com.skillmatch.dto.AnalysisResponse.Coverage;
import com.skillmatch.dto.Requirement;
import java.util.List;

public class CoverageCalculator {
    public Coverage calculate(List<Requirement> requirements) {
        int matched = 0, partial = 0, missing = 0;
        for (Requirement requirement : requirements) {
            if (requirement.importance() != Requirement.Importance.REQUIRED) {
                continue;
            }
            switch (requirement.status()) {
                case MATCHED -> matched++;
                case PARTIAL -> partial++;
                case NOT_EVIDENCED -> missing++;
            }
        }
        int total = matched + partial + missing;
        Integer score = total == 0 ? null : (int) Math.round(100.0 * (matched + 0.5 * partial) / total);
        return new Coverage(score, total, matched, partial, missing);
    }
}
