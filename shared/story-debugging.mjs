export function explainError(rawError) {
  if (!rawError) return "";

  if (rawError.includes("Execution timed out")) {
    return "Your code ran for too long and was stopped. This usually happens when a loop runs forever because its stopping condition is never reached (an infinite loop). Check if you are modifying the loop list or if the loop variable is never updating.";
  }

  if (rawError.includes("SyntaxError")) {
    if (rawError.includes("invalid syntax")) {
      return "There is a syntax error in your code. Double check if you forgot a colon (`:`) at the end of a `for` loop header, `if` statement, or `else` statement. Also check for open parentheses or quotation marks.";
    }
    return "Python could not parse your code. Check for typos, missing characters like colons `:`, brackets, or mismatched quote marks.";
  }

  if (rawError.includes("IndentationError")) {
    return "You have an indentation problem. Python requires lines of code inside a loop or conditional block to be indented (press Tab or add spaces). Check if the code block under your loop or `if` statement is properly aligned.";
  }

  if (rawError.includes("NameError")) {
    const match = rawError.match(/name '([^']+)' is not defined/);
    const varName = match ? match[1] : "a variable";
    return `You tried to use ${varName} before creating it. Check if you misspelled the variable name, or if you forgot to initialize it (like ${varName} = 0) at the start of your code.`;
  }

  if (rawError.includes("IndexError")) {
    return "You tried to access an item in a list using an index that is out of range. For example, asking for the 5th item when the list only contains 3 items. Remember that list indexing in Python starts at 0, not 1.";
  }

  if (rawError.includes("TypeError")) {
    if (
      rawError.includes("object of type") &&
      rawError.includes("has no len")
    ) {
      return "You tried to get the length (`len()`) of a single value (like an integer or boolean) which does not have a length. Make sure you pass a list or dictionary to `len()`, not a single number.";
    }
    if (
      rawError.includes("can only concatenate str") ||
      rawError.includes("unsupported operand type")
    ) {
      return "You tried to perform arithmetic or combine values of incompatible types (such as adding text/string to a number). You may need to convert types, e.g., converting a number to a string using `str(value)`.";
    }
    return "You are performing an operation on incompatible data types. Check what values you are passing to functions or operators.";
  }

  if (rawError.includes("KeyError")) {
    const match = rawError.match(/KeyError: '([^']+)'/);
    const keyName = match ? match[1] : "a key";
    return `You tried to look up the key '${keyName}' in a dictionary, but that key does not exist. Check if the key is spelled correctly or check if the key is missing in the dictionary.`;
  }

  return "An error occurred during execution. Read the traceback below to identify which line failed, and check your syntax or values.";
}

// Deterministic reading aid; unknown lines are shown as Python, not invented explanations.
export async function translateCodeToEnglish(code) {
  if (!code) return "No code provided.";
  return String(code)
    .split("\n")
    .map((line) => {
      const indent = line.match(/^\s*/)[0];
      const text = line.trim();
      let explanation;
      if (!text) return "";
      if (text.startsWith("#"))
        explanation = "Comment: " + text.slice(1).trim();
      else if (/^print\(/.test(text))
        explanation = "Display " + text.slice(6).replace(/\)$/, "");
      else if (/^if /.test(text))
        explanation =
          "If " +
          text.slice(3).replace(/:$/, "") +
          ", follow the indented steps.";
      else if (/^elif /.test(text))
        explanation =
          "Otherwise, if " +
          text.slice(5).replace(/:$/, "") +
          ", follow these steps.";
      else if (text === "else:") explanation = "Otherwise, follow these steps.";
      else if (/^while /.test(text))
        explanation =
          "Repeat while " + text.slice(6).replace(/:$/, "") + " remains true.";
      else if (/^for /.test(text))
        explanation =
          "For each " +
          text.slice(4).replace(/:$/, "") +
          ", follow the indented steps.";
      else if (/^def /.test(text))
        explanation = "Define " + text.slice(4).replace(/:$/, "") + ".";
      else if (/^return(?: |$)/.test(text))
        explanation = "Return " + text.slice(6).trim() + " to the caller.";
      else if (text === "break") explanation = "Leave the current loop.";
      else if (text === "continue")
        explanation = "Move to the next loop iteration.";
      else if (/^[A-Za-z_]\w*\s*=(?!=)/.test(text))
        explanation =
          "Store the right-hand value using " + text.split("=")[0].trim() + ".";
      else explanation = "Read this Python instruction: " + text;
      return indent + explanation;
    })
    .join("\n");
}

export const THINK_ALOUD_STEPS = [
  { id: "goal", number: 1, title: "Restate the goal" },
  { id: "symptom", number: 2, title: "Read the symptom" },
  { id: "trace", number: 3, title: "Trace line by line" },
  { id: "hypothesis", number: 4, title: "Form a hypothesis" },
  { id: "experiment", number: 5, title: "Test one minimal change" },
  { id: "verify", number: 6, title: "Verify & explain" },
];

function summarizeCodeStructure(code) {
  const lines = String(code ?? "")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));
  const cues = [];
  if (lines.some((l) => /^(for|while)\b/.test(l))) cues.push("loop bounds and updates");
  if (lines.some((l) => /^(if|elif|else)\b/.test(l))) cues.push("branch conditions");
  if (lines.some((l) => l.includes("[") && l.includes("]"))) cues.push("0-based indices or dictionary keys");
  if (lines.some((l) => /^return\b/.test(l))) cues.push("return vs print");
  if (lines.some((l) => l.includes("def "))) cues.push("function inputs and outputs");
  if (!cues.length) cues.push("each assignment and output statement");
  return `Trace ${cues.join(", ")} across ${lines.length} active line${lines.length === 1 ? "" : "s"}.`;
}

function matchHypothesisText(text) {
  const q = String(text || "").toLowerCase();
  if (/loop|repeat|stop|while|for\b/.test(q)) {
    return "Check the loop condition, the value that changes each round, and the condition that stops repetition.";
  }
  if (/index|list|range|dict|key/.test(q)) {
    return "Check the collection length and remember that the first index is 0; the last valid index is length minus 1.";
  }
  if (/if|condition|branch|elif|else/.test(q)) {
    return "Write down when each condition is True and check which branch will run for the test input.";
  }
  if (/return|function|print|def\b/.test(q)) {
    return "A return sends a result to the caller; print displays it. Check which result the challenge expects.";
  }
  return "";
}

function hypothesisHint(challenge, userCode, message) {
  return (
    matchHypothesisText(message) ||
    matchHypothesisText(`${challenge?.concepts?.join(" ") || ""} ${userCode || ""}`) ||
    "Trace the values one line at a time, then run the provided tests and compare the actual result with the stated goal."
  );
}

export function buildThinkAloudSteps(challenge, userCode = "", message = "", debugResult = null) {
  const title = challenge?.title || "this challenge";
  const goalText = challenge?.expectedLogic
    ? `State what "${title}" must do before editing. Target logic summary: ${String(challenge.expectedLogic).split("\n")[0]}`
    : `In your own words, state what "${title}" should output for its sample input before touching the code.`;

  let symptomText;
  if (debugResult?.success) {
    symptomText = "All verification tests currently pass. Confirm there are no edge-case surprises left.";
  } else if (debugResult?.failedCase?.type === "crash") {
    const explained = explainError(debugResult.failedCase.rawError || debugResult.failedCase.error);
    symptomText = `Test #${debugResult.failedCase.index || 1} crashed: ${explained}`;
  } else if (debugResult?.failedCase?.type === "logical") {
    symptomText = `Test #${debugResult.failedCase.index || 1} produced ${JSON.stringify(debugResult.failedCase.actual ?? "")} instead of ${JSON.stringify(debugResult.failedCase.expected ?? "")}.`;
  } else {
    symptomText = "Run the code once to capture the exact error message or wrong output before changing anything.";
  }

  const traceText = summarizeCodeStructure(userCode);
  const hypText = hypothesisHint(challenge, userCode, message);
  const firstHint = Array.isArray(challenge?.hints) && challenge.hints[0]
    ? ` First clue to test: ${challenge.hints[0]}`
    : "";

  return [
    {
      ...THINK_ALOUD_STEPS[0],
      prompt: "What should the program do for the test input?",
      guidance: goalText,
    },
    {
      ...THINK_ALOUD_STEPS[1],
      prompt: "What did Python actually do instead?",
      guidance: symptomText,
    },
    {
      ...THINK_ALOUD_STEPS[2],
      prompt: "Which variables or control lines change along the path?",
      guidance: `${traceText} Use Plain English view if helpful.`,
    },
    {
      ...THINK_ALOUD_STEPS[3],
      prompt: "What single assumption or line most likely caused the mismatch?",
      guidance: `${hypText}${firstHint}`,
    },
    {
      ...THINK_ALOUD_STEPS[4],
      prompt: "What one minimal edit will test your hypothesis?",
      guidance: "Change one line at a time, predict the new output, then click Run & Verify Code.",
    },
    {
      ...THINK_ALOUD_STEPS[5],
      prompt: "Did every test pass, and why did the fix work?",
      guidance: debugResult?.success
        ? "Verified! Write a 1-line explanation of the bug you caught so you spot it faster next time."
        : "Re-run after your edit. If a test still fails, return to Step 2 with the new symptom.",
    },
  ];
}

function inferStepNumber(message, debugResult) {
  const q = String(message || "").toLowerCase();
  if (/verify|pass|explain|confirm/.test(q) || debugResult?.success) return 6;
  if (/fix|change|edit|try/.test(q)) return 5;
  if (/trace|line|walk|english/.test(q)) return 3;
  if (/\bwhy\b|loop|repeat|stop|index|list|range|dict|key|condition|branch|return|function|print/.test(q)) return 4;
  if (/error|crash|output|fail|wrong/.test(q)) return 2;
  if (/goal|supposed|expect|problem/.test(q)) return 1;
  if (q.trim()) return 4;
  return debugResult?.failedCase ? 2 : 1;
}

export async function localDebugGuide(challenge, userCode, message, options = {}) {
  const title = challenge?.title || "this challenge";
  const steps = buildThinkAloudSteps(challenge, userCode, message, options.debugResult ?? null);
  const requested = Number(options.step);
  const activeStep =
    Number.isInteger(requested) && requested >= 1 && requested <= 6
      ? requested
      : inferStepNumber(message, options.debugResult ?? null);
  const current = steps[activeStep - 1];
  const hint = hypothesisHint(challenge, userCode, message);
  return {
    message: `Local debugging guide for ${title} (Step ${current.number}/6 — ${current.title}): ${activeStep === 4 ? hint : current.guidance}`,
    solved: false,
    activeStep,
    steps,
  };
}
