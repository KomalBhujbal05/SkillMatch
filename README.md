# SkillMatch AI

**Know your fit. Build your edge.** Compare a resume with a job description, see which requirements have supporting evidence, and turn gaps into practice tasks. The local demo shows the full workflow with fictional documents. Live mode compares the documents you supply using the Gemini Developer API.

## Prerequisites

| Component | Version |
| --- | --- |
| JDK | 17 or newer. Verified with JDK 21. |
| Maven | 3.9.11 via the included wrapper |
| Spring Boot | 3.5.11 |
| Spring AI | 1.1.8 BOM and Google GenAI starter |
| Node.js | 22.12 or newer in the 22.x line. Verified with 22.19. |
| Frontend | React 19.1.1, TypeScript 5.9.2, Vite 7.3.8, Lucide React |

Spring AI 1.1.x supports Spring Boot 3.5.x. The frontend test runner is Vitest 5.1.2, which requires Node 22.12+ in the 22.x line. The first build needs access to Maven Central and the npm registry. [Spring AI compatibility](https://github.com/spring-projects/spring-ai/tree/1.1.x) · [Vite 7 release and Node requirements](https://vite.dev/blog/announcing-vite7)

## Run the local demo

In one terminal, start the backend. Demo is the default profile and needs no key.

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

On macOS or Linux, run `sh ./mvnw spring-boot:run` from `backend`. The server binds to `127.0.0.1:8080`.

In a second terminal, from the project root:

```sh
cd frontend
npm ci
npm run dev
```

Open [http://127.0.0.1:5173](http://127.0.0.1:5173), choose **Try an example**, then **Analyze fictional sample**. The expected report shows **50%** coverage. Java, Spring Boot and REST APIs are evidenced. AWS, Docker and GenAI are gaps. React is preferred and does not affect the score. Demo needs the local Spring backend. The demo API returns the same fictional fixture for every valid request, including requests that contain different text.

## Run a live Gemini smoke test

1. Create a private Gemini Developer API key in Google AI Studio. Check the project’s pricing and quota and pick a model that supports free-tier text generation for your account. There is no built-in model or billing fallback. [Google AI Studio](https://aistudio.google.com/apikey) · [Pricing](https://ai.google.dev/gemini-api/docs/pricing) · [Rate limits](https://ai.google.dev/gemini-api/docs/rate-limits)
2. Stop the demo backend. In the backend PowerShell terminal, enter the key via a masked prompt and supply your confirmed model.

   ```powershell
   cd backend
   $env:GEMINI_API_KEY = [System.Net.NetworkCredential]::new('', (Read-Host 'Gemini API key' -AsSecureString)).Password
   $env:GEMINI_MODEL = Read-Host 'Confirmed free-tier model ID'
   .\mvnw.cmd spring-boot:run "-Dspring-boot.run.profiles=live"
   ```

   On macOS or Linux, export the same variables in the backend terminal, then run `sh ./mvnw spring-boot:run -Dspring-boot.run.profiles=live`. The backend process inherits the terminal variables. The example environment file is a reference and does not load automatically.
3. Reload the frontend. Confirm the header says **Live AI**. Load the fictional sample, check the privacy confirmation and click **Analyze my resume**. Expect a **Live AI** report with evidence quotes drawn from the fictional inputs. Coverage may vary with the provider’s interpretation.
4. A missing key or model produces `503 AI_NOT_CONFIGURED`. A quota response produces `429 AI_RATE_LIMIT`. Check the model and quota in AI Studio or try again later. The UI retains the input on failure.

Live mode uses `spring.ai.google.genai.api-key` and `spring.ai.google.genai.chat.options.model`, the property names in the pinned Spring AI series. Demo disables provider auto-configuration. [Spring AI 1.1 Google GenAI reference](https://docs.spring.io/spring-ai/reference/1.1/api/chat/google-genai-chat.html)

## Request flow

```text
React form → Vite /api proxy → Spring MVC → AnalysisService
    → DemoLlmClient → local synthetic fixture
    → GeminiLlmClient → Spring AI ChatClient → Gemini Developer API
    → typed output + evidence checks → CoverageCalculator → React report
```

| File | Responsibility |
| --- | --- |
| [AnalysisController](backend/src/main/java/com/skillmatch/controller/AnalysisController.java) | Health, request binding and validation |
| [AnalysisService](backend/src/main/java/com/skillmatch/service/AnalysisService.java) | Live consent, model output validation, evidence checks and response assembly |
| [GeminiLlmClient](backend/src/main/java/com/skillmatch/ai/GeminiLlmClient.java) | Separate system and JSON user messages, typed ChatClient conversion and provider error mapping |
| [System prompt](backend/src/main/resources/prompts/analyze.txt) | Extraction, alternatives, evidence and recommendation rules |
| [CoverageCalculator](backend/src/main/java/com/skillmatch/service/CoverageCalculator.java) | Deterministic scoring for required items |
| [App](frontend/src/App.tsx) | Input state, mode, request cancellation and result focus |
| [Project specification](docs/PROJECT_SPEC.md) | Design brief, architecture and acceptance criteria |

## API

`GET /api/health` returns `{"status":"UP","mode":"demo"}` or mode `live`. It checks the application mode without making a provider call.

`POST /api/analyze` accepts JSON with `resumeText` and `jobDescription` of 40–12,000 trimmed characters each, optional `targetRole` up to 100 characters and `consent: true` for live mode. From the project root, run the API with the included fictional inputs:

```powershell
Invoke-RestMethod -Uri http://127.0.0.1:8080/api/analyze -Method Post `
  -ContentType application/json -InFile backend/src/main/resources/demo-input.json
```

The response includes mode, role, coverage, summary, requirements and evidence, learning priorities, resume suggestions, interview questions and a disclaimer. See the [sample documents](backend/src/main/resources/demo-input.json) and [sample comparison](backend/src/main/resources/demo-analysis.json).

| HTTP status | Meaning |
| --- | --- |
| 400 | Invalid JSON, invalid fields or missing live consent |
| 413 | Request body exceeded 150,000 bytes |
| 429 | Provider quota or local concurrency limit |
| 502 | Provider failure or malformed or unverifiable model output |
| 503 | Provider timeout or missing live configuration |
| 500 | Unexpected internal error |

Errors contain a stable code, a safe message and optional field names.

## Scoring and limitations

`round(100 × (matched + 0.5 × partial) / requiredTotal)`

Only required requirements contribute. Three matches, one partial and two gaps give `round(100 × 3.5 / 6) = 58%`. If there are no required requirements, the score is null. The model is asked to group acceptable alternatives and merge synonyms. The server rejects duplicate normalized names and checks evidence quotes against the original text with case and whitespace normalization. A quote can be real even when its interpretation is incomplete. The report identifies what the supplied text supports and cannot assess qualifications absent from the documents. Analysis is limited to 30 requirements.

Use **Print report** to open the browser print dialog or save a PDF. Printing includes the full evidence matrix and study hints, regardless of the active screen filter.

## Credentials and privacy

Keep the key in the backend environment. Never prefix it with `VITE_`, paste it into the frontend, or add it to Git. The UI keeps text in memory and the server does not persist submissions. The request body, prompts and raw provider content are excluded from application logs. Remove names, contact details and other sensitive material before opting into live analysis. Google may use free-tier submissions to improve its products under applicable terms. [Gemini API terms](https://ai.google.dev/gemini-api/terms)

The SDK makes one attempt with a 40-second transport timeout. The server stops waiting after 45 seconds, permits one active comparison per process and never retries the model automatically. The browser times out after 60 seconds and ignores outdated results after edits.

## Tests and build

```powershell
# From backend
.\mvnw.cmd verify

# From frontend
npm run build
npm run lint
npm test
```

The backend tests cover validation, evidence, scoring, safe error mapping, the demo profile and the live Spring AI adapter with a mocked model. Frontend tests cover the fictional sample, validation, consent, cancellation, pending state, retry and filters. Live Gemini verification requires a configured private key and eligible quota.

## Screenshots

[Desktop workspace](docs/screenshots/workspace.png) · [Desktop report](docs/screenshots/results.png) · [320 px mobile report](docs/screenshots/mobile-report.png)

The screenshots show the synthetic analysis in Chromium. The browser check also covered 768 px, keyboard-operated filters, result focus, reduced-motion mode and print rendering.
