package com.skillmatch.exception;

import com.skillmatch.dto.ErrorResponse;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;
import org.springframework.web.context.request.WebRequest;
import java.util.List;

@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {
    @ExceptionHandler(AnalysisException.class)
    ResponseEntity<ErrorResponse> analysisError(AnalysisException error) {
        var kind = error.kind();
        return ResponseEntity.status(kind.status).body(new ErrorResponse(kind.name(), kind.message, null));
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException error,
            HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        List<String> fields = error.getBindingResult().getFieldErrors().stream()
                .map(field -> field.getField()).distinct().toList();
        return ResponseEntity.badRequest().body(new ErrorResponse("INVALID_INPUT",
                "Enter 40–12,000 characters per document and up to 100 for the role.", fields));
    }

    @Override
    protected ResponseEntity<Object> handleHttpMessageNotReadable(HttpMessageNotReadableException error,
            HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        return ResponseEntity.badRequest().body(new ErrorResponse("INVALID_INPUT", "Send a valid JSON analysis request.", null));
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<ErrorResponse> unexpected() {
        return ResponseEntity.internalServerError()
                .body(new ErrorResponse("INTERNAL_ERROR", "The comparison could not be completed. Try again.", null));
    }
}
