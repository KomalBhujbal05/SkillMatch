package com.skillmatch.ai;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.*;
import com.skillmatch.dto.*;
import com.skillmatch.exception.AnalysisException;
import com.skillmatch.exception.AnalysisException.Kind;
import org.slf4j.*;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.converter.BeanOutputConverter;
import org.springframework.ai.converter.StructuredOutputConverter;
import org.springframework.core.io.ClassPathResource;
import java.io.IOException;
import java.net.SocketTimeoutException;
import java.net.http.HttpTimeoutException;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;
import static com.skillmatch.exception.AnalysisException.Kind.*;

public class GeminiLlmClient implements LlmClient, AutoCloseable {
    private static final Logger LOG = LoggerFactory.getLogger(GeminiLlmClient.class);
    private static final int TIMEOUT_SECONDS = 45;
    private final ChatClient client;
    private final ObjectMapper mapper;
    private final String systemPrompt;
    private final String model;
    private final StructuredOutputConverter<ModelAnalysis> converter;
    private final ExecutorService worker = Executors.newSingleThreadExecutor(task -> {
        Thread thread = new Thread(task, "gemini-analysis");
        thread.setDaemon(true);
        return thread;
    });
    private final Semaphore inFlight = new Semaphore(1);

    public GeminiLlmClient(ChatClient client, ObjectMapper mapper, String model) throws IOException {
        this.client = client;
        this.model = model;
        this.mapper = mapper.copy().enable(DeserializationFeature.FAIL_ON_MISSING_CREATOR_PROPERTIES)
                .enable(DeserializationFeature.FAIL_ON_UNKNOWN_PROPERTIES);
        this.systemPrompt = new ClassPathResource("prompts/analyze.txt").getContentAsString(StandardCharsets.UTF_8);
        String format = new BeanOutputConverter<>(ModelAnalysis.class).getFormat();
        this.converter = new StructuredOutputConverter<>() {
            @Override public String getFormat() {
                return format;
            }

            @Override public ModelAnalysis convert(String response) {
                if (response == null || response.isBlank()) {
                    throw new AnalysisException(AI_INVALID_RESPONSE);
                }
                try {
                    return GeminiLlmClient.this.mapper.readValue(response, ModelAnalysis.class);
                } catch (JsonProcessingException error) {
                    throw new AnalysisException(AI_INVALID_RESPONSE);
                }
            }
        };
    }

    @Override
    public ModelAnalysis analyze(AnalysisRequest input) {
        if (!inFlight.tryAcquire()) {
            throw new AnalysisException(AI_RATE_LIMIT);
        }
        UUID requestId = UUID.randomUUID();
        long start = System.nanoTime();
        String status = "OK";
        Future<ModelAnalysis> task = worker.submit(() -> {
            try {
                return compare(input);
            } finally {
                inFlight.release();
            }
        });
        try {
            return task.get(TIMEOUT_SECONDS, TimeUnit.SECONDS);
        } catch (TimeoutException | InterruptedException error) {
            if (error instanceof InterruptedException) {
                Thread.currentThread().interrupt();
            }
            // Keep the slot occupied until the SDK exits, even when the HTTP response has timed out.
            status = AI_TIMEOUT.name();
            throw new AnalysisException(AI_TIMEOUT);
        } catch (ExecutionException error) {
            Kind kind = classify(error.getCause());
            status = kind.name();
            throw new AnalysisException(kind);
        } finally {
            LOG.info("requestId={} model={} durationMs={} status={}", requestId, model,
                    TimeUnit.NANOSECONDS.toMillis(System.nanoTime() - start), status);
        }
    }

    private ModelAnalysis compare(AnalysisRequest input) throws JsonProcessingException {
        String documents = mapper.writeValueAsString(Map.of(
                "resumeText", input.resumeText(), "jobDescription", input.jobDescription(),
                "targetRole", Objects.toString(input.targetRole(), "")));
        return client.prompt().system(systemPrompt).user(documents).call().entity(converter);
    }

    private Kind classify(Throwable error) {
        for (Throwable cause = error; cause != null; cause = cause.getCause()) {
            if (cause instanceof AnalysisException analysis) {
                return analysis.kind();
            }
            if (cause instanceof JsonProcessingException) {
                return AI_INVALID_RESPONSE;
            }
            if (cause instanceof SocketTimeoutException || cause instanceof HttpTimeoutException) {
                return AI_TIMEOUT;
            }
            if (cause instanceof com.google.genai.errors.ApiException api) {
                return switch (api.code()) {
                    case 429 -> AI_RATE_LIMIT;
                    case 408, 504 -> AI_TIMEOUT;
                    case 401, 403 -> AI_NOT_CONFIGURED;
                    default -> AI_UNAVAILABLE;
                };
            }
        }
        return AI_UNAVAILABLE;
    }

    @Override
    public void close() {
        worker.shutdownNow();
    }
}
