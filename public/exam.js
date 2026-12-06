const QUESTIONS = [
  // =========================================================
  // DOMAIN 1: Agentic Architecture & Orchestration (27% -> 5 Qs)
  // =========================================================
  {
    id: 1,
    domain: "Agentic Architecture & Orchestration",
    stem: `<p>You are designing a customer support agent using Claude and Model Context Protocol (MCP) tools to handle account updates and refunds. During staging tests, when a user submits an ambiguous refund request (e.g., "refund my last order, maybe partial"), the agent enters an infinite tool-calling loop, repeatedly querying the billing database with slightly altered invalid parameters until it hits the maximum token limit.</p>
<p>Which architectural change best resolves this issue while preserving a good user experience?</p>`,
    options: [
      "Increase max_tokens and the maximum turn limit so the agent has more room to self-correct its parameters.",
      "Implement loop-detection and a state guard in the orchestration layer that intercepts repeated identical/failing tool calls and escalates to a human or asks the user for clarification.",
      "Remove all MCP tools and inline the entire billing database schema and policies into the system prompt.",
      "Wrap the tool execution block in a local try/catch loop that automatically retries failed database queries up to 5 times before returning."
    ],
    correct: 1,
    explanation: "Orchestration-layer loop detection and state guards prevent runaway token burn and force a clean fallback (clarifying with the user or escalating to a human). Increasing max_tokens or adding blind retries ('retry futility') only prolongs the loop, while removing tools breaks live data access."
  },
  {
    id: 2,
    domain: "Agentic Architecture & Orchestration",
    stem: `<p>Your team is building an automated migration agent that updates 40 independent microservices in a monorepo to a new logging library. Running everything sequentially in a single agent conversation causes context bloat, slow execution, and cross-service confusion.</p>
<p>What is the most effective orchestration pattern for this workload?</p>`,
    options: [
      "Use a coordinator agent that spawns isolated subagents per service (with scoped file paths and a shared task spec), then aggregates their verification results.",
      "Concatenate all 40 microservices into a single 180,000-token prompt and ask Claude to output one giant unified diff.",
      "Disable tool use and have Claude generate a bash script from memory to sed-replace logging calls across the repo.",
      "Run 40 agents against the exact same working directory simultaneously without branch or workspace isolation."
    ],
    correct: 0,
    explanation: "A coordinator-subagent architecture with isolated workspaces keeps each subagent's context focused on a single service, prevents file edit collisions, and allows parallel execution with centralized verification."
  },
  {
    id: 3,
    domain: "Agentic Architecture & Orchestration",
    stem: `<p>You are implementing an autonomous research agent loop using the Claude Messages API. Currently, your loop terminates only when Claude's text response contains the exact substring <code>"TASK_COMPLETE"</code>. In production, Claude occasionally mentions <code>"TASK_COMPLETE"</code> while summarizing what it still plans to do, causing premature termination.</p>
<p>How should you control loop termination reliably?</p>`,
    options: [
      "Add stronger uppercase instructions in the system prompt telling Claude never to say TASK_COMPLETE early.",
      "Switch to a deterministic termination signal: stop when response.stop_reason === 'end_turn' (no tool_use blocks) or when Claude invokes a dedicated submit_final_report tool.",
      "Set temperature to 0.0 and parse the last line of the assistant message with a regex.",
      "Hardcode the loop to always run exactly 6 turns regardless of the query."
    ],
    correct: 1,
    explanation: "Relying on magic strings in free-form prose is brittle. Checking API-level stop_reason ('end_turn' vs 'tool_use') or requiring an explicit structured completion tool call provides deterministic loop control."
  },
  {
    id: 4,
    domain: "Agentic Architecture & Orchestration",
    stem: `<p>An enterprise finance agent can read invoices, draft payment batches, and execute wire transfers via an external banking tool. Compliance requires that no wire transfer above $5,000 is ever executed without explicit human sign-off, even if the user's initial prompt says "approve everything automatically."</p>
<p>Where should this guardrail be enforced?</p>`,
    options: [
      "In the system prompt: instruct Claude to always ask the user before calling execute_transfer for amounts over $5,000.",
      "In the orchestration/hook layer (pre-tool-execution gate) that inspects the tool arguments deterministically and pauses for human approval before calling the banking API.",
      "In a post-execution audit log that emails the finance team after the transfer completes.",
      "By lowering the model's temperature to 0 so it follows the $5,000 rule more strictly."
    ],
    correct: 1,
    explanation: "Prompt instructions alone can be bypassed by conflicting user instructions or model error. Hard policy boundaries—especially irreversible financial actions—must be enforced deterministically in code (pre-tool hooks / orchestration gates) outside the model."
  },
  {
    id: 5,
    domain: "Agentic Architecture & Orchestration",
    stem: `<p>You are building a CI pull-request review workflow that must run three independent checks on every PR: (1) security vulnerability scan, (2) API backward-compatibility check, and (3) test coverage gap analysis. Each check needs different specialized instructions and takes ~20 seconds.</p>
<p>Which architecture minimizes latency and keeps each review focused?</p>`,
    options: [
      "Chain all three checks into one sequential conversation so the third check can read the first two checks' reasoning.",
      "Fan out three parallel specialized subagents on the PR diff, then pass their structured findings to a coordinator/synthesizer step to deduplicate and post one cohesive review.",
      "Run only the security check on every PR and run the other two checks once a week.",
      "Put all three rubrics into a single prompt and ask Claude to output three separate sections in one turn."
    ],
    correct: 1,
    explanation: "Because the three checks are independent, parallel fan-out reduces wall-clock latency from ~60s to ~20s while giving each subagent a clean, unpolluted context window. A synthesizer step then merges and deduplicates the findings."
  },

  // =========================================================
  // DOMAIN 2: Claude Code Configuration & Workflows (20% -> 4 Qs)
  // =========================================================
  {
    id: 6,
    domain: "Claude Code Configuration & Workflows",
    stem: `<p>Your engineering team uses Claude Code on a shared TypeScript monorepo. Everyone needs Claude to follow the team's test commands and architectural conventions, but individual developers also want their own personal preferences (e.g., preferred verbosity or local mock endpoints) without polluting git history.</p>
<p>How should you structure the configuration files?</p>`,
    options: [
      "Commit all team conventions in a root CLAUDE.md tracked by git, and have developers put personal overrides in git-ignored CLAUDE.local.md (or user-level ~/.claude/CLAUDE.md).",
      "Have each developer maintain their own copy of CLAUDE.md and never commit one to the repository.",
      "Store team conventions in a Slack pinned message and ask developers to paste it at the start of every session.",
      "Put both team conventions and personal preferences in package.json scripts."
    ],
    correct: 0,
    explanation: "Claude Code loads a hierarchy of memory files: shared project conventions belong in version-controlled CLAUDE.md at the repo root, while personal/local preferences belong in CLAUDE.local.md (git-ignored) or ~/.claude/CLAUDE.md."
  },
  {
    id: 7,
    domain: "Claude Code Configuration & Workflows",
    stem: `<p>You want to run Claude Code inside a GitHub Actions workflow to automatically triage newly opened issues, label them, and output a JSON summary for downstream automation—without any interactive terminal prompts.</p>
<p>Which invocation pattern is designed for this CI/CD use case?</p>`,
    options: [
      "Run interactive claude inside a tmux session and pipe keystrokes to it.",
      "Use headless print mode (claude -p \"...\") with --output-format json and explicitly scoped --allowedTools.",
      "Use claude --plan-only and parse the terminal ANSI color codes.",
      "Install the Claude Desktop GUI app on the GitHub Actions runner."
    ],
    correct: 1,
    explanation: "claude -p (print/headless mode) executes non-interactively in CI/CD pipelines, supports --output-format json for machine-readable results, and lets you restrict capabilities via --allowedTools."
  },
  {
    id: 8,
    domain: "Claude Code Configuration & Workflows",
    stem: `<p>A security audit flags that developers using Claude Code could accidentally allow the agent to read production <code>.env</code> secrets or run destructive commands like <code>rm -rf</code> or <code>git push --force</code>.</p>
<p>What is the recommended way to enforce these boundaries in the repository?</p>`,
    options: [
      "Add a polite note at the bottom of CLAUDE.md asking Claude not to read .env files.",
      "Configure explicit permissions.deny rules in .claude/settings.json (and/or PreToolUse hooks) to block reading sensitive paths and executing dangerous bash patterns.",
      "Rely on developers to carefully read every single tool-use prompt in auto-accept mode.",
      "Rename .env to .config so Claude doesn't recognize it."
    ],
    correct: 1,
    explanation: "Declarative permissions.deny rules in .claude/settings.json and PreToolUse hooks enforce hard technical boundaries that cannot be overridden by prompt drift."
  },
  {
    id: 9,
    domain: "Claude Code Configuration & Workflows",
    stem: `<p>Your team repeatedly performs a multi-step database migration checklist (generate migration, run local dry-run, verify rollback SQL, update schema docs) using Claude Code. Currently, engineers copy-paste a 40-line prompt from a wiki page, leading to inconsistent results.</p>
<p>Which Claude Code feature best standardizes this repeatable workflow?</p>`,
    options: [
      "Package the workflow as a reusable Skill / custom slash command in .claude/skills/ (or .claude/commands/) checked into the repo.",
      "Increase the context window size in settings.",
      "Ask every engineer to bookmark the wiki page and paste it manually.",
      "Convert the checklist into a binary executable."
    ],
    correct: 0,
    explanation: "Repository-checked Skills (SKILL.md) and custom slash commands encapsulate repeatable team workflows with consistent instructions and tool guidance, invokable on demand."
  },

  // =========================================================
  // DOMAIN 3: Prompt Engineering & Structured Output (20% -> 4 Qs)
  // =========================================================
  {
    id: 10,
    domain: "Prompt Engineering & Structured Output",
    stem: `<p>An invoice extraction pipeline asks Claude to return JSON with fields <code>vendor_name</code>, <code>total_amount</code>, and <code>line_items</code>. Even with "Return ONLY valid JSON, no markdown" in the prompt, ~3% of responses include conversational preamble or trailing commas, breaking <code>JSON.parse()</code> in production.</p>
<p>What is the most reliable architectural fix?</p>`,
    options: [
      "Add 'I will tip you $100 if you output valid JSON' to the system prompt.",
      "Use schema-enforced structured outputs (JSON Schema / tool-use input_schema with strict validation) so the API guarantees schema-conformant JSON.",
      "Write a complex regex to strip markdown fences and hope no prose appears inside.",
      "Retry the request in a loop until JSON.parse() succeeds."
    ],
    correct: 1,
    explanation: "Structured outputs / strict tool schemas enforce grammar-level JSON conformance at the API layer, eliminating syntax errors and conversational wrappers instead of relying on brittle post-processing or prompt pleas."
  },
  {
    id: 11,
    domain: "Prompt Engineering & Structured Output",
    stem: `<p>You are classifying customer feedback into 4 categories: <code>Bug</code>, <code>Feature Request</code>, <code>Billing</code>, and <code>Praise</code>. Zero-shot classification achieves 74% accuracy because users often bundle a billing complaint with a feature request, and the model guesses inconsistently on boundary cases.</p>
<p>Which prompt engineering technique will most effectively stabilize classification accuracy?</p>`,
    options: [
      "Shorten the prompt to just the 4 category names to reduce token usage.",
      "Provide explicit tie-breaking decision criteria plus 3–5 curated few-shot examples demonstrating how boundary/mixed cases should be classified.",
      "Increase temperature to 0.9 so the model explores more interpretations.",
      "Translate the prompt into XML without changing any examples or rules."
    ],
    correct: 1,
    explanation: "Explicit decision rules (e.g., precedence for mixed intents) combined with targeted few-shot examples covering edge cases directly teach the model your exact classification boundary."
  },
  {
    id: 12,
    domain: "Prompt Engineering & Structured Output",
    stem: `<p>Every night at 2:00 AM, your analytics job needs to summarize and tag 50,000 support transcripts. Results are not needed until 8:00 AM, and keeping API costs low is a top priority.</p>
<p>Which Claude API integration strategy best fits these requirements?</p>`,
    options: [
      "Send 50,000 synchronous real-time requests sequentially from a single script.",
      "Use the Message Batches API to submit the workload asynchronously for a 50% cost reduction and high-throughput processing within the 24-hour SLA.",
      "Open 500 concurrent streaming SSE connections simultaneously.",
      "Concatenate all 50,000 transcripts into a single prompt."
    ],
    correct: 1,
    explanation: "The Message Batches API is purpose-built for asynchronous, non-latency-sensitive bulk workloads, offering 50% lower pricing and avoiding real-time rate-limit contention."
  },
  {
    id: 13,
    domain: "Prompt Engineering & Structured Output",
    stem: `<p>A medical-coding assistant must (1) extract clinical entities from a 12-page chart, (2) map each entity to ICD-10 candidate codes, and (3) verify exclusions against payer rules. Doing all three in a single prompt causes frequent skipped exclusions and hallucinated codes.</p>
<p>How should you redesign the prompt architecture?</p>`,
    options: [
      "Use prompt chaining: split the task into discrete sequential steps (Extract -> Map -> Verify) with structured intermediate outputs and validation between stages.",
      "Repeat the entire instruction set three times in one prompt.",
      "Remove the verification step to make the prompt shorter.",
      "Switch to a smaller context window."
    ],
    correct: 0,
    explanation: "Prompt chaining decomposes complex multi-constraint reasoning into focused stages. Each step receives clean, structured input from the previous step and can be independently validated."
  },

  // =========================================================
  // DOMAIN 4: Tool Design & MCP Integration (18% -> 4 Qs)
  // =========================================================
  {
    id: 14,
    domain: "Tool Design & MCP Integration",
    stem: `<p>Your agent has two MCP tools: <code>get_customer_record(id)</code> and <code>fetch_client_profile(customer_id, include_orders)</code>. Telemetry shows Claude frequently picks the wrong tool or passes a <code>MM/DD/YYYY</code> date string when <code>YYYY-MM-DD</code> is expected.</p>
<p>What is the best tool-design improvement?</p>`,
    options: [
      "Add 10 more specialized tools so each edge case has its own function.",
      "Consolidate overlapping tools into a single unambiguous tool with a clear name, explicit parameter descriptions including format examples (e.g., 'ISO 8601: YYYY-MM-DD'), and strict JSON Schema types/patterns.",
      "Remove tool descriptions entirely so Claude infers behavior from parameter names.",
      "Convert all parameters to untyped strings and parse them with heuristics on the server."
    ],
    correct: 1,
    explanation: "Overlapping tools and vague schemas are a primary cause of tool-selection errors. Consolidating redundant tools and writing crystal-clear descriptions with format examples and strict schemas dramatically improves tool-call accuracy."
  },
  {
    id: 15,
    domain: "Tool Design & MCP Integration",
    stem: `<p>When an external shipping API experiences a transient 503 outage or receives an invalid tracking ID, your MCP tool currently returns a raw 80-line Python traceback as a plain string. Claude often misinterprets the traceback and retries with fabricated tracking numbers.</p>
<p>How should your tool report errors back to Claude?</p>`,
    options: [
      "Return an empty string so Claude doesn't get confused by the stack trace.",
      "Return a structured error payload (with is_error: true) containing a clear error code, whether the error is retryable, and actionable next steps (e.g., 'Invalid tracking ID format; ask user to verify').",
      "Crash the entire agent process immediately on any tool error.",
      "Swallow the error and return a fake 'Delivered' status."
    ],
    correct: 1,
    explanation: "Structured, actionable tool errors (using is_error: true and clear guidance) allow Claude to distinguish transient/retryable failures from permanent input errors and respond appropriately."
  },
  {
    id: 16,
    domain: "Tool Design & MCP Integration",
    stem: `<p>Your organization has five different internal AI apps (Claude Desktop, a Slack bot, a web IDE, and two internal agents) that all need controlled read access to Jira, Postgres, and internal docs. Currently, each app maintains its own custom API wrappers and auth logic.</p>
<p>Which architectural approach best standardizes and secures these integrations?</p>`,
    options: [
      "Expose internal systems as standardized Model Context Protocol (MCP) servers with scoped least-privilege credentials so all clients share one governed tool layer.",
      "Give every AI app direct root database credentials and let each team write custom HTTP clients.",
      "Export Postgres and Jira nightly into CSV files and paste them into prompts.",
      "Disable external integrations and rely on Claude's pretraining knowledge."
    ],
    correct: 0,
    explanation: "MCP provides a standardized, reusable client-server protocol for tools and resources, eliminating duplicated glue code while centralizing authentication, auditing, and least-privilege access."
  },
  {
    id: 17,
    domain: "Tool Design & MCP Integration",
    stem: `<p>A <code>search_logs</code> tool executes a query and returns the full raw JSON of 500 matching log entries (~45,000 tokens) directly into the conversation. After two tool calls, the context window overflows and latency spikes.</p>
<p>What is the recommended tool-design fix?</p>`,
    options: [
      "Truncate the response randomly at 10,000 characters in the middle of a JSON object.",
      "Implement server-side filtering, pagination (limit/offset), and field projection in the tool so it returns concise, high-signal summaries or top-N matches.",
      "Instruct the user to never ask questions that match more than 5 logs.",
      "Store the 500 logs in the system prompt instead."
    ],
    correct: 1,
    explanation: "Tools should be designed to return concise, high-signal payloads. Adding pagination, filtering, and summary projections at the tool layer preserves context budget and improves reasoning quality."
  },

  // =========================================================
  // DOMAIN 5: Context Management & Reliability (15% -> 3 Qs)
  // =========================================================
  {
    id: 18,
    domain: "Context Management & Reliability",
    stem: `<p>An enterprise legal-review app sends 85,000-token contracts to Claude. Users notice that when key termination clauses sit in the middle of the contract, Claude occasionally forgets formatting rules or misses constraints defined at the very top of the prompt.</p>
<p>How should you structure the prompt to mitigate this long-context degradation?</p>`,
    options: [
      "Place core instructions at the beginning, wrap the document in clear XML tags (e.g., &lt;contract&gt;), and reiterate critical constraints/output rules at the end (sandwich prompting) right before the final query.",
      "Move all instructions to the middle of the contract text.",
      "Split the contract into 100-word fragments and process each without any shared context.",
      "Remove all formatting instructions."
    ],
    correct: 0,
    explanation: "Sandwich prompting (placing instructions at the start and reinforcing key constraints at the end after long context) combined with clear XML delimiters significantly improves instruction adherence across large context windows."
  },
  {
    id: 19,
    domain: "Context Management & Reliability",
    stem: `<p>A long-running autonomous coding agent performs 35+ turns of file reads, test runs, and edits. By turn 25, token usage approaches the context limit, and the agent begins repeating earlier mistakes and forgetting the original acceptance criteria.</p>
<p>Which context management strategy best maintains reliability over long horizons?</p>`,
    options: [
      "Never prune history; let the API throw a context_length_exceeded error and restart from scratch.",
      "Implement context compaction: periodically summarize completed tool-use history into a concise state summary, prune stale tool outputs, and keep the core goal/plan pinned.",
      "Delete the system prompt after turn 10 to free up tokens.",
      "Disable all test output so no tool results enter the context."
    ],
    correct: 1,
    explanation: "Rolling compaction (summarizing older turns, pruning verbose stale tool outputs, and preserving pinned goals/decisions) keeps the active context lean and high-signal over long-running sessions."
  },
  {
    id: 20,
    domain: "Context Management & Reliability",
    stem: `<p>You are building a regulatory compliance Q&amp;A assistant over internal policy PDFs. Auditors require zero unverified claims: every policy statement in Claude's answer must be traceable to an exact source document and clause.</p>
<p>Which design pattern best enforces provenance and reduces unsupported claims?</p>`,
    options: [
      "Ask Claude 'Are you sure?' in a follow-up turn.",
      "Require structured output with an explicit citations array containing chunk_id and verbatim quote from the retrieved context, and programmatically verify that each quote exists in the retrieved chunks before displaying.",
      "Set temperature to 0 and omit source metadata from the retrieved chunks.",
      "Instruct Claude to cite page numbers from memory even if not present in the retrieved text."
    ],
    correct: 1,
    explanation: "Requiring verbatim quotes + chunk IDs in a structured schema and verifying them deterministically against the retrieved passages ensures strong provenance and catches hallucinated citations before they reach the user."
  }
];

// =========================================================
// EXAM STATE
// =========================================================
const EXAM_DURATION_SEC = 40 * 60; // 40 minutes for 20 questions (proportional to 120m / 60Q)

let state = {
  mode: "exam", // "exam" | "practice"
  currentIndex: 0,
  answers: Array(QUESTIONS.length).fill(null),
  flagged: Array(QUESTIONS.length).fill(false),
  struck: QUESTIONS.map(() => [false, false, false, false]),
  practiceChecked: Array(QUESTIONS.length).fill(false),
  secondsLeft: EXAM_DURATION_SEC,
  timerHidden: false,
  timerInterval: null,
  startTimeMs: null,
  navFilter: "all",
  reviewFilter: "all",
  resultFilter: "all",
  fontSize: 16
};

// =========================================================
// DOM ELEMENTS
// =========================================================
const screens = {
  welcome: document.getElementById("welcome-screen"),
  exam: document.getElementById("exam-screen"),
  review: document.getElementById("review-screen"),
  results: document.getElementById("results-screen")
};

const el = {
  startBtn: document.getElementById("start-exam-btn"),
  timerBox: document.getElementById("timer-box"),
  timerDisplay: document.getElementById("timer-display"),
  timerLabel: document.getElementById("timer-label"),
  reviewTimerDisplay: document.getElementById("review-timer-display"),
  qCurrentNum: document.getElementById("q-current-num"),
  qIdLabel: document.getElementById("q-id-label"),
  domainBadge: document.getElementById("domain-badge"),
  questionStem: document.getElementById("question-stem"),
  optionsContainer: document.getElementById("options-container"),
  flagBtn: document.getElementById("flag-btn"),
  flagBtnText: document.getElementById("flag-btn-text"),
  prevBtn: document.getElementById("prev-btn"),
  nextBtn: document.getElementById("next-btn"),
  reviewScreenBtn: document.getElementById("review-screen-btn"),
  endExamTopBtn: document.getElementById("end-exam-top-btn"),
  navGrid: document.getElementById("nav-grid"),
  statAnswered: document.getElementById("stat-answered"),
  statFlagged: document.getElementById("stat-flagged"),
  navigatorPane: document.getElementById("navigator-pane"),
  toggleNavBtn: document.getElementById("toggle-nav-btn"),
  closeNavBtn: document.getElementById("close-nav-btn"),
  fontDecBtn: document.getElementById("font-dec-btn"),
  fontIncBtn: document.getElementById("font-inc-btn"),
  practiceControls: document.getElementById("practice-controls"),
  checkAnswerBtn: document.getElementById("check-answer-btn"),
  practiceFeedback: document.getElementById("practice-feedback"),
  // Review screen
  reviewTbody: document.getElementById("review-tbody"),
  reviewSummaryText: document.getElementById("review-summary-text"),
  backToExamBtn: document.getElementById("back-to-exam-btn"),
  finalSubmitBtn: document.getElementById("final-submit-btn"),
  // Results screen
  resultBadge: document.getElementById("result-badge"),
  scaledScore: document.getElementById("scaled-score"),
  rawScore: document.getElementById("raw-score"),
  pctScore: document.getElementById("pct-score"),
  timeTaken: document.getElementById("time-taken"),
  domainBars: document.getElementById("domain-bars"),
  explanationsList: document.getElementById("explanations-list"),
  retakeBtn: document.getElementById("retake-btn"),
  // Scratchpad
  scratchpadBtn: document.getElementById("scratchpad-btn"),
  scratchpadModal: document.getElementById("scratchpad-modal"),
  closeScratchpadBtn: document.getElementById("close-scratchpad-btn"),
  doneScratchpadBtn: document.getElementById("done-scratchpad-btn"),
  clearScratchpadBtn: document.getElementById("clear-scratchpad-btn"),
  scratchpadText: document.getElementById("scratchpad-text")
};

function showScreen(name) {
  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[name].classList.add("active");
  window.scrollTo(0, 0);
}

function formatTime(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// =========================================================
// EXAM LIFECYCLE
// =========================================================
function startExam() {
  const selectedMode = document.querySelector('input[name="exam-mode"]:checked')?.value || "exam";
  state = {
    mode: selectedMode,
    currentIndex: 0,
    answers: Array(QUESTIONS.length).fill(null),
    flagged: Array(QUESTIONS.length).fill(false),
    struck: QUESTIONS.map(() => [false, false, false, false]),
    practiceChecked: Array(QUESTIONS.length).fill(false),
    secondsLeft: EXAM_DURATION_SEC,
    timerHidden: false,
    timerInterval: null,
    startTimeMs: Date.now(),
    navFilter: "all",
    reviewFilter: "all",
    resultFilter: "all",
    fontSize: 16
  };

  if (state.mode === "practice") {
    el.timerBox.classList.add("hidden");
  } else {
    el.timerBox.classList.remove("hidden");
    startTimer();
  }

  showScreen("exam");
  renderQuestion();
  renderNavigator();
}

function startTimer() {
  clearInterval(state.timerInterval);
  updateTimerUI();
  state.timerInterval = setInterval(() => {
    state.secondsLeft -= 1;
    updateTimerUI();
    if (state.secondsLeft <= 0) {
      clearInterval(state.timerInterval);
      submitExam();
    }
  }, 1000);
}

function updateTimerUI() {
  const formatted = formatTime(Math.max(0, state.secondsLeft));
  el.timerDisplay.textContent = state.timerHidden ? "Hidden" : formatted;
  el.reviewTimerDisplay.textContent = formatted;
  if (state.secondsLeft <= 300) {
    el.timerBox.classList.add("warning");
  } else {
    el.timerBox.classList.remove("warning");
  }
}

// =========================================================
// QUESTION RENDERING
// =========================================================
function renderQuestion() {
  const idx = state.currentIndex;
  const q = QUESTIONS[idx];
  const letters = ["A", "B", "C", "D"];

  el.qCurrentNum.textContent = idx + 1;
  el.qIdLabel.textContent = `Question ${idx + 1}`;
  el.domainBadge.textContent = q.domain;
  el.questionStem.innerHTML = q.stem;

  // Flag state
  const isFlagged = state.flagged[idx];
  el.flagBtn.setAttribute("aria-pressed", String(isFlagged));
  el.flagBtnText.textContent = isFlagged ? "Flagged" : "Flag for Review";

  // Options
  el.optionsContainer.innerHTML = "";
  q.options.forEach((optText, optIdx) => {
    const row = document.createElement("div");
    row.className = "option-row";
    if (state.answers[idx] === optIdx) row.classList.add("selected");
    if (state.struck[idx][optIdx]) row.classList.add("struck");

    const label = document.createElement("label");
    label.className = "option-main";

    const radio = document.createElement("input");
    radio.type = "radio";
    radio.name = `q-${idx}`;
    radio.value = String(optIdx);
    radio.checked = state.answers[idx] === optIdx;
    radio.addEventListener("change", () => {
      state.answers[idx] = optIdx;
      renderQuestion();
      renderNavigator();
    });

    const letterSpan = document.createElement("span");
    letterSpan.className = "option-letter";
    letterSpan.textContent = `${letters[optIdx]}.`;

    const textSpan = document.createElement("span");
    textSpan.className = "option-text";
    textSpan.textContent = optText;

    label.appendChild(radio);
    label.appendChild(letterSpan);
    label.appendChild(textSpan);

    // Right-click to strikethrough (classic Pearson VUE behavior)
    label.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      toggleStrike(idx, optIdx);
    });

    const strikeBtn = document.createElement("button");
    strikeBtn.type = "button";
    strikeBtn.className = "strike-btn";
    strikeBtn.title = "Strike out option";
    strikeBtn.textContent = "S̶";
    strikeBtn.addEventListener("click", () => toggleStrike(idx, optIdx));

    row.appendChild(label);
    row.appendChild(strikeBtn);
    el.optionsContainer.appendChild(row);
  });

  // Practice mode controls
  if (state.mode === "practice") {
    el.practiceControls.classList.remove("hidden");
    if (state.practiceChecked[idx]) {
      showPracticeFeedback(idx);
    } else {
      el.practiceFeedback.classList.add("hidden");
    }
  } else {
    el.practiceControls.classList.add("hidden");
    el.practiceFeedback.classList.add("hidden");
  }

  // Prev / Next buttons
  el.prevBtn.disabled = idx === 0;
  el.nextBtn.textContent = idx === QUESTIONS.length - 1 ? "Review & Submit →" : "Next →";
}

function toggleStrike(qIdx, optIdx) {
  state.struck[qIdx][optIdx] = !state.struck[qIdx][optIdx];
  renderQuestion();
}

function showPracticeFeedback(idx) {
  const q = QUESTIONS[idx];
  const userAns = state.answers[idx];
  const letters = ["A", "B", "C", "D"];
  const isCorrect = userAns === q.correct;

  el.practiceFeedback.className = `practice-feedback ${isCorrect ? "correct" : "incorrect"}`;
  el.practiceFeedback.innerHTML = `
    <strong>${isCorrect ? "✓ Correct!" : `✕ Incorrect — Correct Answer is ${letters[q.correct]}`}</strong>
    <p style="margin:6px 0 0">${q.explanation}</p>
  `;
  el.practiceFeedback.classList.remove("hidden");
}

// =========================================================
// NAVIGATOR
// =========================================================
function renderNavigator() {
  el.navGrid.innerHTML = "";
  let answeredCount = 0;
  let flaggedCount = 0;

  QUESTIONS.forEach((_, idx) => {
    const isAnswered = state.answers[idx] !== null;
    const isFlagged = state.flagged[idx];
    if (isAnswered) answeredCount++;
    if (isFlagged) flaggedCount++;

    if (state.navFilter === "unanswered" && isAnswered) return;
    if (state.navFilter === "flagged" && !isFlagged) return;

    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "nav-tile";
    if (isAnswered) tile.classList.add("answered");
    if (isFlagged) tile.classList.add("flagged");
    if (idx === state.currentIndex) tile.classList.add("current");
    tile.textContent = String(idx + 1);
    tile.addEventListener("click", () => {
      state.currentIndex = idx;
      renderQuestion();
      renderNavigator();
      el.navigatorPane.classList.remove("open");
    });
    el.navGrid.appendChild(tile);
  });

  el.statAnswered.textContent = String(answeredCount);
  el.statFlagged.textContent = String(flaggedCount);
}

// =========================================================
// ITEM REVIEW SCREEN
// =========================================================
function openReviewScreen() {
  showScreen("review");
  renderReviewTable();
}

function renderReviewTable() {
  const letters = ["A", "B", "C", "D"];
  const answeredCount = state.answers.filter((a) => a !== null).length;
  const flaggedCount = state.flagged.filter(Boolean).length;
  el.reviewSummaryText.textContent = `${answeredCount} of ${QUESTIONS.length} answered · ${flaggedCount} flagged for review. Click any row to revisit.`;

  el.reviewTbody.innerHTML = "";
  QUESTIONS.forEach((q, idx) => {
    const ans = state.answers[idx];
    const isAnswered = ans !== null;
    const isFlagged = state.flagged[idx];

    if (state.reviewFilter === "unanswered" && isAnswered) return;
    if (state.reviewFilter === "flagged" && !isFlagged) return;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><strong>Q${idx + 1}</strong></td>
      <td>${q.domain}</td>
      <td><span class="status-pill ${isAnswered ? "answered" : "unanswered"}">${isAnswered ? "Answered" : "Incomplete"}</span></td>
      <td>${isAnswered ? letters[ans] : "—"}</td>
      <td>${isFlagged ? "⚑ Flagged" : "—"}</td>
      <td><button type="button" class="btn btn-sm btn-outline">Go to Q${idx + 1}</button></td>
    `;
    tr.querySelector("button").addEventListener("click", () => {
      state.currentIndex = idx;
      showScreen("exam");
      renderQuestion();
      renderNavigator();
    });
    el.reviewTbody.appendChild(tr);
  });
}

// =========================================================
// SUBMIT & SCORE REPORT
// =========================================================
function submitExam() {
  clearInterval(state.timerInterval);

  const elapsedSec = Math.max(1, Math.round((Date.now() - state.startTimeMs) / 1000));
  let correctCount = 0;

  const domainStats = {};
  QUESTIONS.forEach((q, idx) => {
    if (!domainStats[q.domain]) {
      domainStats[q.domain] = { total: 0, correct: 0 };
    }
    domainStats[q.domain].total += 1;
    if (state.answers[idx] === q.correct) {
      correctCount += 1;
      domainStats[q.domain].correct += 1;
    }
  });

  // Scaled 100-1000 (passing 720)
  const scaled = 100 + Math.round((correctCount / QUESTIONS.length) * 900);
  const passed = scaled >= 720;

  el.resultBadge.textContent = passed ? "PASS" : "DID NOT PASS";
  el.resultBadge.className = `result-badge ${passed ? "pass" : "fail"}`;
  el.scaledScore.textContent = String(scaled);
  el.rawScore.textContent = `${correctCount} / ${QUESTIONS.length}`;
  el.pctScore.textContent = `${Math.round((correctCount / QUESTIONS.length) * 100)}%`;
  el.timeTaken.textContent = formatTime(elapsedSec);

  // Domain bars
  el.domainBars.innerHTML = "";
  Object.entries(domainStats).forEach(([domain, stats]) => {
    const pct = Math.round((stats.correct / stats.total) * 100);
    const item = document.createElement("div");
    item.className = "domain-bar-item";
    item.innerHTML = `
      <div class="domain-bar-label">
        <span>${domain}</span>
        <strong>${stats.correct}/${stats.total} (${pct}%)</strong>
      </div>
      <div class="domain-bar-track">
        <div class="domain-bar-fill" style="width:${pct}%"></div>
      </div>
    `;
    el.domainBars.appendChild(item);
  });

  showScreen("results");
  renderExplanations();
}

function renderExplanations() {
  const letters = ["A", "B", "C", "D"];
  el.explanationsList.innerHTML = "";

  QUESTIONS.forEach((q, idx) => {
    const userAns = state.answers[idx];
    const isCorrect = userAns === q.correct;
    const isFlagged = state.flagged[idx];

    if (state.resultFilter === "incorrect" && isCorrect) return;
    if (state.resultFilter === "flagged" && !isFlagged) return;

    const div = document.createElement("div");
    div.className = `exp-item ${isCorrect ? "correct" : "incorrect"}`;
    div.innerHTML = `
      <div class="exp-top">
        <span class="exp-q-num">Question ${idx + 1} · ${q.domain}</span>
        <span class="status-pill ${isCorrect ? "answered" : "unanswered"}">
          ${isCorrect ? "✓ Correct" : "✕ Incorrect"} ${isFlagged ? "· ⚑ Flagged" : ""}
        </span>
      </div>
      <div class="question-stem" style="margin-bottom:10px; font-size:14.5px">${q.stem}</div>
      <div class="exp-answers">
        <span><strong>Your Answer:</strong> ${userAns !== null ? `${letters[userAns]}. ${q.options[userAns]}` : "Not answered"}</span>
        <span><strong>Correct Answer:</strong> ${letters[q.correct]}. ${q.options[q.correct]}</span>
      </div>
      <div class="exp-rationale"><strong>Explanation:</strong> ${q.explanation}</div>
    `;
    el.explanationsList.appendChild(div);
  });
}

// =========================================================
// EVENT LISTENERS
// =========================================================
el.startBtn.addEventListener("click", startExam);

el.timerBox.addEventListener("click", () => {
  state.timerHidden = !state.timerHidden;
  el.timerLabel.textContent = state.timerHidden ? "Timer:" : "Time Remaining:";
  updateTimerUI();
});

el.flagBtn.addEventListener("click", () => {
  state.flagged[state.currentIndex] = !state.flagged[state.currentIndex];
  renderQuestion();
  renderNavigator();
});

el.prevBtn.addEventListener("click", () => {
  if (state.currentIndex > 0) {
    state.currentIndex -= 1;
    renderQuestion();
    renderNavigator();
  }
});

el.nextBtn.addEventListener("click", () => {
  if (state.currentIndex < QUESTIONS.length - 1) {
    state.currentIndex += 1;
    renderQuestion();
    renderNavigator();
  } else {
    openReviewScreen();
  }
});

el.reviewScreenBtn.addEventListener("click", openReviewScreen);
el.endExamTopBtn.addEventListener("click", openReviewScreen);

el.backToExamBtn.addEventListener("click", () => {
  showScreen("exam");
  renderQuestion();
  renderNavigator();
});

el.finalSubmitBtn.addEventListener("click", () => {
  const unanswered = state.answers.filter((a) => a === null).length;
  if (unanswered > 0) {
    const ok = window.confirm(`You have ${unanswered} unanswered question(s). Are you sure you want to submit your exam?`);
    if (!ok) return;
  }
  submitExam();
});

el.checkAnswerBtn.addEventListener("click", () => {
  const idx = state.currentIndex;
  if (state.answers[idx] === null) {
    alert("Please select an option first.");
    return;
  }
  state.practiceChecked[idx] = true;
  showPracticeFeedback(idx);
});

// Font size controls
el.fontDecBtn.addEventListener("click", () => {
  state.fontSize = Math.max(13, state.fontSize - 1);
  document.documentElement.style.setProperty("--q-font-size", `${state.fontSize}px`);
});

el.fontIncBtn.addEventListener("click", () => {
  state.fontSize = Math.min(22, state.fontSize + 1);
  document.documentElement.style.setProperty("--q-font-size", `${state.fontSize}px`);
});

// Mobile navigator drawer
el.toggleNavBtn.addEventListener("click", () => el.navigatorPane.classList.add("open"));
el.closeNavBtn.addEventListener("click", () => el.navigatorPane.classList.remove("open"));

// Filter buttons
document.querySelectorAll(".nav-filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-filter").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.navFilter = btn.dataset.filter;
    renderNavigator();
  });
});

document.querySelectorAll("[data-rfilter]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-rfilter]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.reviewFilter = btn.dataset.rfilter;
    renderReviewTable();
  });
});

document.querySelectorAll("[data-efilter]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll("[data-efilter]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.resultFilter = btn.dataset.efilter;
    renderExplanations();
  });
});

// Scratchpad modal
el.scratchpadBtn.addEventListener("click", () => el.scratchpadModal.classList.remove("hidden"));
el.closeScratchpadBtn.addEventListener("click", () => el.scratchpadModal.classList.add("hidden"));
el.doneScratchpadBtn.addEventListener("click", () => el.scratchpadModal.classList.add("hidden"));
el.clearScratchpadBtn.addEventListener("click", () => {
  el.scratchpadText.value = "";
});

// Retake
el.retakeBtn.addEventListener("click", () => {
  clearInterval(state.timerInterval);
  showScreen("welcome");
});
