package com.skillmatch.dto;

import jakarta.validation.constraints.*;

public record LearningAction(
        @NotBlank @Size(max = 140) String skill,
        @NotNull Priority priority,
        @NotBlank @Size(max = 500) String why,
        @NotBlank @Size(max = 500) String task,
        @NotBlank @Size(max = 500) String doneWhen) {
    public enum Priority { HIGH, MEDIUM, LOW }
}
