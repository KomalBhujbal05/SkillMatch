package com.skillmatch.dto;

import jakarta.validation.constraints.*;

public record Requirement(
        @NotBlank @Size(max = 140) String name,
        @NotNull Importance importance,
        @NotNull Status status,
        @NotBlank @Size(max = 400) String jdEvidence,
        @Size(max = 400) String resumeEvidence,
        @NotBlank @Size(max = 500) String nextAction) {
    public enum Importance { REQUIRED, PREFERRED }
    public enum Status { MATCHED, PARTIAL, NOT_EVIDENCED }
}
