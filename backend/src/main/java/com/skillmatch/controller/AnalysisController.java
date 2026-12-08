package com.skillmatch.controller;

import com.skillmatch.dto.*;
import com.skillmatch.service.AnalysisService;
import jakarta.validation.Valid;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class AnalysisController {
    private final AnalysisService service;

    public AnalysisController(AnalysisService service) {
        this.service = service;
    }

    @GetMapping("/health")
    Map<String, String> health() {
        return Map.of("status", "UP", "mode", service.mode());
    }

    @PostMapping("/analyze")
    ResponseEntity<AnalysisResponse> analyze(@Valid @RequestBody AnalysisRequest input) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore()).body(service.analyze(input));
    }
}
