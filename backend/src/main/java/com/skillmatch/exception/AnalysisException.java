package com.skillmatch.exception;

import org.springframework.http.HttpStatus;

public class AnalysisException extends RuntimeException {
    public enum Kind {
        CONSENT_REQUIRED(HttpStatus.BAD_REQUEST, "Confirm the privacy notice before sending your text."),
        AI_RATE_LIMIT(HttpStatus.TOO_MANY_REQUESTS, "The request limit was reached. Wait a moment and try again."),
        AI_INVALID_RESPONSE(HttpStatus.BAD_GATEWAY, "Gemini returned an incomplete or unverifiable comparison. Try again."),
        AI_UNAVAILABLE(HttpStatus.BAD_GATEWAY, "Gemini could not complete the comparison. Try again or check the model configuration."),
        AI_TIMEOUT(HttpStatus.SERVICE_UNAVAILABLE, "Gemini took too long to respond. Try again or shorten the text."),
        AI_NOT_CONFIGURED(HttpStatus.SERVICE_UNAVAILABLE, "Set GEMINI_API_KEY and GEMINI_MODEL in the backend environment and restart it.");

        public final HttpStatus status;
        public final String message;

        Kind(HttpStatus status, String message) {
            this.status = status;
            this.message = message;
        }
    }

    private final Kind kind;

    public AnalysisException(Kind kind) {
        super(kind.message);
        this.kind = kind;
    }

    public Kind kind() {
        return kind;
    }
}
