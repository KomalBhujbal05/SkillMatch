package com.skillmatch;

import com.skillmatch.dto.Requirement;
import com.skillmatch.dto.Requirement.Importance;
import com.skillmatch.dto.Requirement.Status;
import com.skillmatch.service.CoverageCalculator;
import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;

class CoverageCalculatorTest {
    private final CoverageCalculator calculator = new CoverageCalculator();

    @Test
    void weightsPartialEvidenceAndRoundsWholePercent() {
        var coverage = calculator.calculate(List.of(required(Status.MATCHED), required(Status.MATCHED),
                required(Status.MATCHED), required(Status.PARTIAL), required(Status.NOT_EVIDENCED),
                required(Status.NOT_EVIDENCED)));
        assertEquals(58, coverage.score());
        assertEquals(3, coverage.matched());
        assertEquals(1, coverage.partial());
        assertEquals(2, coverage.notEvidenced());
    }

    @Test
    void preferredOnlyHasNoRequiredScore() {
        var coverage = calculator.calculate(List.of(new Requirement("React", Importance.PREFERRED,
                Status.MATCHED, "React", "React", "Review components")));
        assertNull(coverage.score());
        assertEquals(0, coverage.requiredTotal());
        assertEquals(0, coverage.matched());
    }

    private Requirement required(Status status) {
        return new Requirement("Example", Importance.REQUIRED, status, "Example", null, "Practice");
    }
}
