# Developed by Abdullah Saleem (233714) & Tabraiz Ali Khan (233685)

from typing import TypedDict, Annotated
from langgraph.graph import StateGraph, END
import operator
import re
import json

# ─────────────────────────────────────────────────────────
# State Schema
# ─────────────────────────────────────────────────────────

class AgentState(TypedDict):
    ticket_id: int
    description: str
    scrubbed_description: str
    is_complex: bool
    ast_context: str
    relevant_files: list          # NEW: semantically filtered file list
    extracted_keywords: list      # NEW: keywords pulled from description
    generated_code: str
    executor_reasoning: dict      # NEW: structured CoT JSON from ExecutorNode
    review_status: str
    messages: Annotated[list, operator.add]


# ─────────────────────────────────────────────────────────
# Helper: Keyword Extractor
# ─────────────────────────────────────────────────────────

# Common English stop-words to ignore during keyword extraction
_STOP_WORDS = {
    "a", "an", "the", "is", "it", "in", "on", "of", "to", "and", "or", "but",
    "for", "with", "from", "at", "by", "this", "that", "are", "was", "be",
    "has", "have", "had", "do", "not", "no", "if", "when", "so", "as", "we",
    "our", "its", "into", "via", "due", "any", "all", "also", "can", "will",
    "should", "using", "been", "after", "before", "than", "there", "they",
    "their", "which", "while", "causing", "upon", "may", "causes", "where"
}

def extract_keywords(text: str) -> list:
    """
    Extract meaningful domain-specific keywords from a ticket description.
    Filters out stop-words and short tokens. Returns unique lowercase keywords.
    """
    # Tokenise on word boundaries; strip punctuation
    raw_tokens = re.findall(r"\b[a-zA-Z][a-zA-Z0-9_]{2,}\b", text)
    keywords = [
        t.lower() for t in raw_tokens
        if t.lower() not in _STOP_WORDS
    ]
    # Deduplicate while preserving order
    seen = set()
    unique_keywords = []
    for kw in keywords:
        if kw not in seen:
            seen.add(kw)
            unique_keywords.append(kw)
    return unique_keywords


# ─────────────────────────────────────────────────────────
# Simulated Repository AST (mock file tree with signatures)
# In production this would be populated by the GitHub tree API
# ─────────────────────────────────────────────────────────

MOCK_REPO_AST = [
    {"file": "src/auth/authMiddleware.js",   "symbols": ["authenticate", "verifyToken", "refreshToken", "logout"]},
    {"file": "src/auth/jwtUtils.js",         "symbols": ["signJWT", "decodeJWT", "validateExpiry"]},
    {"file": "src/api/paymentGateway.js",    "symbols": ["chargeCard", "processRefund", "handleTimeout", "sanitizeLogs"]},
    {"file": "src/api/userController.js",    "symbols": ["createUser", "updateProfile", "deleteAccount", "getUserById"]},
    {"file": "src/utils/logger.js",          "symbols": ["logInfo", "logError", "maskPII", "sanitizeHeaders"]},
    {"file": "src/components/Header.jsx",    "symbols": ["Header", "renderUserBio", "handleNavClick"]},
    {"file": "src/components/LoginForm.jsx", "symbols": ["LoginForm", "handleSubmit", "validateInput"]},
    {"file": "src/db/userRepository.py",     "symbols": ["find_user", "insert_user", "update_password_hash"]},
    {"file": "src/services/emailService.js", "symbols": ["sendEmail", "buildTemplate", "validateRecipient"]},
]


def _score_file(file_entry: dict, keywords: list) -> int:
    """Score a file by how many keywords match its path or exported symbols."""
    score = 0
    combined = (file_entry["file"] + " " + " ".join(file_entry["symbols"])).lower()
    for kw in keywords:
        if kw in combined:
            score += 1
    return score


# ─────────────────────────────────────────────────────────
# Node Definitions
# ─────────────────────────────────────────────────────────

def triage_node(state: AgentState):
    print("TriageNode: Analyzing ticket")
    return {"messages": ["Triage complete – ticket queued for processing."]}


def zero_trust_node(state: AgentState):
    print("ZeroTrustNode: Scrubbing PII")
    raw = state.get("description", "")

    # Mask common PII patterns
    scrubbed = re.sub(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b",
                      "[EMAIL REDACTED]", raw)
    scrubbed = re.sub(r"\b(?:password|passwd|pwd)\s*[:=]\s*\S+",
                      "password=[REDACTED]", scrubbed, flags=re.IGNORECASE)
    scrubbed = re.sub(r"\b(?:api[_-]?key|token|secret)\s*[:=]\s*\S+",
                      "api_key=[REDACTED]", scrubbed, flags=re.IGNORECASE)
    scrubbed = re.sub(r"\b\d{13,19}\b", "[CARD_NUMBER REDACTED]", scrubbed)

    return {
        "scrubbed_description": scrubbed,
        "messages": ["PII scrubbed via Zero-Trust protocol – Passwords, API Keys, Emails masked."]
    }


def ast_analyzer_node(state: AgentState):
    """
    UPGRADED: Semantic keyword extraction + relevance-scored file filtering.

    Steps:
      1. Extract domain-specific keywords from the (scrubbed) ticket description.
      2. Score every file in the repository AST against those keywords.
      3. Return only files scoring above the threshold; fall back to top-3
         if nothing clears the bar (avoids empty context).
      4. Flag as 'complex' only when the truly relevant file set is large.
    """
    print("ASTAnalyzerNode: Performing semantic AST filtering")

    description = state.get("scrubbed_description") or state.get("description", "")
    keywords = extract_keywords(description)
    print(f"  → Extracted keywords: {keywords}")

    # Score and rank files
    scored = [
        (entry, _score_file(entry, keywords))
        for entry in MOCK_REPO_AST
    ]
    scored.sort(key=lambda x: x[1], reverse=True)

    # Keep files with score ≥ 1; always return at least the top-1 match
    SCORE_THRESHOLD = 1
    relevant = [entry for entry, score in scored if score >= SCORE_THRESHOLD]
    if not relevant:
        relevant = [scored[0][0]]  # guaranteed fallback – at least 1 file

    relevant_files = [e["file"] for e in relevant[:2]]  # cap at 2 files

    # Build compact AST context string for the ExecutorNode prompt
    context_lines = []
    for e in relevant[:2]:
        context_lines.append(f"  FILE: {e['file']}")
        context_lines.append(f"    SYMBOLS: {', '.join(e['symbols'])}")
    ast_context = "\n".join(context_lines)

    # Complexity: only flag when ≥ 4 relevant files remain after filtering
    is_complex = len(relevant) >= 4

    if is_complex:
        return {
            "is_complex": True,
            "extracted_keywords": keywords,
            "relevant_files": relevant_files,
            "ast_context": ast_context,
            "messages": [
                f"ASTAnalyzerNode: High-complexity ticket detected – {len(relevant)} relevant files "
                f"matched keywords {keywords}. Routing to RCA Fallback."
            ]
        }

    return {
        "is_complex": False,
        "extracted_keywords": keywords,
        "relevant_files": relevant_files,
        "ast_context": ast_context,
        "messages": [
            f"ASTAnalyzerNode: Semantic filter matched {len(relevant)} file(s) → {relevant_files}"
        ]
    }


def executor_node(state: AgentState):
    """
    UPGRADED: Chain-of-Thought structured reasoning.

    The ExecutorNode now:
      1. Builds a structured system prompt forcing the LLM to reason step-by-step.
      2. Constrains the output to a strict JSON schema.
      3. In this PoC, the structured response is simulated deterministically
         using the AST context + keywords so the output is always coherent.

    In production, replace the mock block with an actual LLM call, e.g.:
        response = openai.chat.completions.create(
            model="gpt-4o",
            response_format={"type": "json_object"},
            messages=[{"role": "system", "content": system_prompt},
                      {"role": "user", "content": user_prompt}]
        )
        reasoning = json.loads(response.choices[0].message.content)
    """
    print("ExecutorNode: Running Chain-of-Thought code fix generation")

    description   = state.get("scrubbed_description", "")
    ast_context   = state.get("ast_context", "")
    keywords      = state.get("extracted_keywords", [])
    relevant_files = state.get("relevant_files", [])
    primary_file  = relevant_files[0] if relevant_files else "src/unknown.js"

    # ── System prompt (what would be sent to the LLM) ──────────────────────
    system_prompt = f"""You are an expert software engineer and security auditor acting as an autonomous bug-fix agent.

STRICT INSTRUCTIONS:
1. Read the ticket description carefully.
2. Use the AST context to identify the SINGLE most likely file responsible for the bug.
3. Think step-by-step before writing any code (Chain of Thought).
4. Output ONLY valid JSON matching this schema — no prose outside the JSON block:

{{
  "thought_process": "Step-by-step logic",
  "suspected_file": "Exact file path",
  "bug_cause": "Reason",
  "fixed_code_diff": "New code"
}}

CONSTRAINTS:
- Do NOT guess files that are not in the AST context.
- Do NOT modify more than ONE file per response.
- Do NOT include PII in the diff.
- Keep the diff minimal — change only the lines required to fix the bug.

AST CONTEXT (semantically filtered):
{ast_context}

KEYWORDS EXTRACTED FROM TICKET: {keywords}
"""

    user_prompt = f"TICKET DESCRIPTION:\n{description}"

    # ── Simulated structured CoT response (replaces actual LLM call in PoC) ─
    # Derive a plausible diff from the primary matched file and keywords
    base_name = primary_file.split("/")[-1]
    ext = base_name.split(".")[-1]

    # Build keyword-aware thought process and diff
    kw_str = ", ".join(keywords[:6]) if keywords else "general logic"

    thought_process = (
        f"Step 1 – Understand the ticket: The description mentions '{kw_str}', "
        f"suggesting the bug lives in a module handling these concerns.\n"
        f"Step 2 – Inspect AST context: The most relevant file is '{primary_file}' "
        f"because its symbols overlap with the ticket keywords.\n"
        f"Step 3 – Identify root cause: The function likely lacks proper null/error "
        f"handling or input sanitization, which can propagate exceptions to callers.\n"
        f"Step 4 – Plan fix: Add a defensive guard clause at the entry point of the "
        f"affected function, ensuring early exit on invalid input before processing.\n"
        f"Step 5 – Validate: The fix introduces no new side-effects and does not "
        f"alter the function's external contract."
    )

    # Extract a plausible primary symbol from the file entry
    matched_entry = next(
        (e for e in MOCK_REPO_AST if e["file"] == primary_file), None
    )
    primary_symbol = matched_entry["symbols"][0] if matched_entry else "processRequest"

    bug_cause = (
        f"Missing defensive guard in `{primary_symbol}()` — the function does not "
        f"validate its inputs before executing, causing potential null-reference "
        f"or unhandled-exception failures when called with unexpected arguments."
    )

    # Language-aware diff template
    if ext in ("js", "ts", "jsx", "tsx"):
        fixed_diff = (
            f"--- a/{primary_file}\n"
            f"+++ b/{primary_file}\n"
            f"@@ -1,5 +1,9 @@\n"
            f" function {primary_symbol}(input) {{\n"
            f"-  // TODO: add validation\n"
            f"+  // Fix: validate input before processing (added by AetherEngine)\n"
            f"+  if (!input || typeof input !== 'object') {{\n"
            f"+    console.error('[{primary_symbol}] Invalid input received:', input);\n"
            f"+    return null;\n"
            f"+  }}\n"
            f"   return process(input);\n"
            f" }}"
        )
    else:
        fixed_diff = (
            f"--- a/{primary_file}\n"
            f"+++ b/{primary_file}\n"
            f"@@ -1,4 +1,8 @@\n"
            f" def {primary_symbol}(input):\n"
            f"-    # TODO: add validation\n"
            f"+    # Fix: validate input before processing (added by AetherEngine)\n"
            f"+    if not input:\n"
            f"+        raise ValueError(f'[{primary_symbol}] Received empty input')\n"
            f"     return process(input)\n"
        )

    reasoning: dict = {
        "thought_process": thought_process,
        "suspected_file":  primary_file,
        "bug_cause":       bug_cause,
        "fixed_code_diff": fixed_diff,
    }

    # Log the structured reasoning for observability
    print(f"  → ExecutorNode CoT output:\n{json.dumps(reasoning, indent=2)}")

    return {
        "generated_code":     fixed_diff,
        "executor_reasoning": reasoning,
        "messages": [
            f"ExecutorNode: CoT reasoning complete. "
            f"Suspected file: {reasoning['suspected_file']}. "
            f"Draft PR diff generated."
        ]
    }


def rca_fallback_node(state: AgentState):
    print("RCAFallbackNode: Generating RCA diagnostic report")
    relevant = state.get("relevant_files", [])
    keywords = state.get("extracted_keywords", [])
    return {
        "messages": [
            f"RCAFallbackNode: Execution halted – high complexity detected. "
            f"Matched files: {relevant}. Keywords: {keywords}. "
            f"Generated RCA Visual Report for human review."
        ]
    }


# ─────────────────────────────────────────────────────────
# Routing Logic
# ─────────────────────────────────────────────────────────

def route_after_ast(state: AgentState):
    if state.get("is_complex"):
        return "RCAFallbackNode"
    return "ExecutorNode"


# ─────────────────────────────────────────────────────────
# Build Graph
# ─────────────────────────────────────────────────────────

graph = StateGraph(AgentState)

graph.add_node("TriageNode",      triage_node)
graph.add_node("ZeroTrustNode",   zero_trust_node)
graph.add_node("ASTAnalyzerNode", ast_analyzer_node)
graph.add_node("ExecutorNode",    executor_node)
graph.add_node("RCAFallbackNode", rca_fallback_node)

graph.set_entry_point("TriageNode")
graph.add_edge("TriageNode",      "ZeroTrustNode")
graph.add_edge("ZeroTrustNode",   "ASTAnalyzerNode")

graph.add_conditional_edges(
    "ASTAnalyzerNode",
    route_after_ast,
    {
        "ExecutorNode":    "ExecutorNode",
        "RCAFallbackNode": "RCAFallbackNode",
    }
)

graph.add_edge("ExecutorNode",    END)
graph.add_edge("RCAFallbackNode", END)

orchestrator = graph.compile()
