// Deterministic local 4-tier hint synthesizer:
// concept -> syntax -> example -> explanation.
// Zero network requests, zero LLMs, zero rewards.

export const HINT_TIERS = ["concept", "syntax", "example", "explanation"];

const KEYWORD_TEMPLATES = {
  break: {
    concept: "Use a loop-control statement that exits the loop immediately once the goal is reached.",
    syntax: "Place the single loop-exit keyword on an indented line inside an `if` branch.",
    example: "Pattern: `if found:\n    <stop loop>` stops checking the remaining items.",
    explanation: "Exiting early avoids unnecessary extra rounds after the condition is already satisfied.",
  },
  continue: {
    concept: "Use a loop-control statement that skips the rest of the current round and moves to the next iteration.",
    syntax: "Place the single skip-round keyword inside the branch that should be ignored.",
    example: "Pattern: `if item < 0:\n    <skip rest of round>` jumps back to the loop header.",
    explanation: "Skipping lets the loop keep running for later items without executing the remaining lines for this one.",
  },
  pass: {
    concept: "Python requires at least one statement inside an indented block; use the no-op placeholder when nothing should happen yet.",
    syntax: "Write the single placeholder keyword aligned inside the block.",
    example: "Pattern: `if not ready:\n    <do nothing>` keeps the syntax valid.",
    explanation: "The no-op placeholder satisfies Python's indentation rule without changing any values.",
  },
  else: {
    concept: "Use the fallback branch that runs only when the preceding condition(s) are False.",
    syntax: "Align the fallback keyword with `if` and end the header with a colon `:`.",
    example: "Pattern: `if score >= 50:\n    print('pass')\n<fallback>:\n    print('retry')`.",
    explanation: "The fallback branch catches every case that did not match the earlier condition checks.",
  },
  elif: {
    concept: "Check an additional condition only after the earlier `if` condition evaluated to False.",
    syntax: "Write `<branch> <condition>:` aligned with the opening `if`.",
    example: "Pattern: `if n > 0:\n    ...\n<next-check> n < 0:\n    ...`.",
    explanation: "Chaining an extra branch keeps the cases mutually exclusive so at most one branch runs.",
  },
  if: {
    concept: "Guard this block so it runs only when a condition evaluates to True.",
    syntax: "Write `<guard> <condition>:` before the indented block.",
    example: "Pattern: `<guard> count > 0:\n    print('ready')`.",
    explanation: "Conditional branching lets the program choose whether to run the indented code based on current state.",
  },
  return: {
    concept: "Send a computed value back to the code that called this function.",
    syntax: "Write `<send-back> <expression>` inside the function body.",
    example: "Pattern: `def double(x):\n    <send-back> x * 2`.",
    explanation: "Unlike `print()`, returning hands the value back to the caller so it can be stored or reused.",
  },
  and: {
    concept: "Combine two conditions so the whole check is True only when both sides are True.",
    syntax: "Place the combining logical operator between the left and right conditions.",
    example: "Pattern: `if age >= 13 <both> has_pass:`.",
    explanation: "This operator short-circuits: if the left side is False, Python stops evaluating and returns that falsy value.",
  },
  or: {
    concept: "Combine two conditions so the whole check is True when at least one side is True.",
    syntax: "Place the alternative logical operator between the left and right conditions.",
    example: "Pattern: `if is_admin <either> is_owner:`.",
    explanation: "This operator short-circuits: if the left side is True, Python returns it immediately without checking the right side.",
  },
  not: {
    concept: "Flip the truthiness of a single condition from True to False or False to True.",
    syntax: "Place the negation operator directly before the condition or value.",
    example: "Pattern: `if <invert> done:` runs while `done` is False.",
    explanation: "Negation inverts a boolean check cleanly without writing `== False`.",
  },
  in: {
    concept: "Test membership in a sequence/collection or bind each element during a `for` loop.",
    syntax: "Place the membership/iteration keyword between the item and the collection.",
    example: "Pattern: `for item <from> basket:` or `if key <inside> table:`.",
    explanation: "This keyword links a variable or value to the collection Python should step through or search.",
  },
  True: {
    concept: "Use Python's boolean literal representing a true / yes condition.",
    syntax: "Boolean literals start with a capital letter and take no quotes.",
    example: "Pattern: `active = <yes>` enables the state flag.",
    explanation: "Python treats `True` (capital T) as a boolean value, not a string or lowercase name.",
  },
  False: {
    concept: "Use Python's boolean literal representing a false / no condition.",
    syntax: "Boolean literals start with a capital letter and take no quotes.",
    example: "Pattern: `done = <no>` marks work as not finished yet.",
    explanation: "Python treats `False` (capital F) as a boolean value, distinct from `'False'` or `false`.",
  },
  None: {
    concept: "Represent the deliberate absence of a value using Python's null singleton.",
    syntax: "Write the single capitalized empty-value literal without quotes.",
    example: "Pattern: `winner = <empty>` initializes a slot before any winner is known.",
    explanation: "Using Python's empty-value literal distinguishes 'no value yet' from `0` or an empty string `''`.",
  },
};

const OPERATOR_TEMPLATES = {
  "==": {
    concept: "Compare two values for equality rather than assigning a variable.",
    syntax: "Use the two-character equality comparison operator between the two expressions.",
    example: "Pattern: `if guess <equals> secret:` checks whether both sides hold the same value.",
    explanation: "A single `=` assigns a name, whereas equality comparison asks a True/False question.",
  },
  "!=": {
    concept: "Check whether two values are different from each other.",
    syntax: "Use the two-character not-equal comparison operator between the two expressions.",
    example: "Pattern: `while reply <differs> 'quit':` keeps looping until they match.",
    explanation: "This comparison evaluates to True whenever the left and right values are not equal.",
  },
  "<=": {
    concept: "Check whether the left value is less than or equal to the right value (inclusive bound).",
    syntax: "Write the less-than symbol followed immediately by `=` with no space.",
    example: "Pattern: `while step <at-most> 5:` includes step `5`.",
    explanation: "Adding `=` makes the upper boundary inclusive so the boundary value itself passes.",
  },
  ">=": {
    concept: "Check whether the left value is greater than or equal to the right value (inclusive bound).",
    syntax: "Write the greater-than symbol followed immediately by `=` with no space.",
    example: "Pattern: `if score <at-least> 60:` includes `60` as passing.",
    explanation: "Adding `=` makes the lower boundary inclusive so exact equality passes too.",
  },
  "<": {
    concept: "Check whether the left value is strictly smaller than the right value.",
    syntax: "Use the single strict less-than symbol between the two values.",
    example: "Pattern: `while count <below> 3:` runs for `0, 1, 2` and stops at `3`.",
    explanation: "A strict comparison excludes equality, stopping right before the boundary value.",
  },
  ">": {
    concept: "Check whether the left value is strictly larger than the right value.",
    syntax: "Use the single strict greater-than symbol between the two values.",
    example: "Pattern: `if balance <above> 0:` runs only for positive balances.",
    explanation: "A strict comparison excludes equality, so zero or equal values take the other branch.",
  },
  "+=": {
    concept: "Update a variable in place by adding an amount to its current value.",
    syntax: "Combine `+` and `=` with no space between them.",
    example: "Pattern: `total <add-assign> price` is shorthand for `total = total + price`.",
    explanation: "Augmented addition keeps the running total growing on each round instead of overwriting it.",
  },
  "-=": {
    concept: "Update a variable in place by subtracting an amount from its current value.",
    syntax: "Combine `-` and `=` with no space between them.",
    example: "Pattern: `lives <sub-assign> 1` is shorthand for `lives = lives - 1`.",
    explanation: "Augmented subtraction steps a counter or remaining amount downward each iteration.",
  },
  "//": {
    concept: "Divide two numbers and drop the fractional remainder (floor division).",
    syntax: "Use two forward slashes with no space between them.",
    example: "Pattern: `mid = (low + high) <floor-div> 2` produces a whole-number index.",
    explanation: "Regular `/` returns a float, whereas floor division produces an integer index suitable for lists.",
  },
  "%": {
    concept: "Find the remainder left over after whole-number division (modulo).",
    syntax: "Use the percent symbol between the dividend and divisor.",
    example: "Pattern: `if num <rem> 2 == 0:` detects even numbers.",
    explanation: "Remainder arithmetic is the standard way to test divisibility or wrap indices around a length.",
  },
  "**": {
    concept: "Raise the left number to the power of the right number.",
    syntax: "Use two asterisks with no space between them.",
    example: "Pattern: `square = n <power> 2` multiplies `n` by itself.",
    explanation: "Python uses double asterisk for exponentiation (unlike `^`, which is bitwise XOR).",
  },
  "=": {
    concept: "Bind a value on the right to the variable name on the left.",
    syntax: "Use a single equals sign between the variable name and its expression.",
    example: "Pattern: `count <bind> 0` stores `0` under the name `count`.",
    explanation: "Single `=` assigns a name; use double `==` only when comparing two values.",
  },
};

function firstSentence(text, maxLen = 180) {
  const cleaned = String(text ?? "")
    .replace(/\*\*|\*|`/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return "";
  const sentence = cleaned.split(/(?<=[.!?])\s+/)[0] || cleaned;
  return sentence.length <= maxLen ? sentence : `${sentence.slice(0, maxLen - 1).trimEnd()}…`;
}

function templateLineForBlank(codeTemplate, blankIndex) {
  if (!codeTemplate || typeof codeTemplate !== "string") return "";
  const regex = /_{2,}/g;
  let current = 0;
  let match;
  while ((match = regex.exec(codeTemplate)) !== null) {
    if (current === blankIndex) {
      const start = codeTemplate.lastIndexOf("\n", match.index) + 1;
      const endPos = codeTemplate.indexOf("\n", match.index);
      const end = endPos === -1 ? codeTemplate.length : endPos;
      return codeTemplate.slice(start, end).trim();
    }
    current++;
  }
  return "";
}

function classifyAndSynthesize(value, context = {}) {
  const trimmed = String(value ?? "").trim();
  const conceptContext = firstSentence(context.conceptReveal);
  const blankLine = templateLineForBlank(context.codeTemplate, context.blankIndex ?? 0);

  if (KEYWORD_TEMPLATES[trimmed]) {
    return { ...KEYWORD_TEMPLATES[trimmed] };
  }
  if (OPERATOR_TEMPLATES[trimmed]) {
    return { ...OPERATOR_TEMPLATES[trimmed] };
  }

  // for <var> in range(start, stop, step)
  let match = trimmed.match(/^for\s+([A-Za-z_]\w*)\s+in\s+range\(([^)]*)\)$/);
  if (match) {
    const args = match[2].split(",").map((a) => a.trim()).filter(Boolean);
    if (args.length === 1) {
      return {
        concept: "Use a counted `for` loop when you already know how many rounds to repeat.",
        syntax: "Structure: `for <name> in range(<count>):` — use `in` and round parentheses `()`.",
        example: "Example for 5 rounds: `for step in range(5):` runs for `0, 1, 2, 3, 4`.",
        explanation: "A single-argument `range(n)` generates `n` integers starting at `0` and stopping before `n`.",
      };
    }
    if (args.length === 3 && args[2].startsWith("-")) {
      return {
        concept: "Use a counted `for` loop with a negative step to count downward.",
        syntax: "Structure: `for <name> in range(<start>, <stop_exclusive>, <negative_step>):`.",
        example: "Example counting 5 down to 1: `for n in range(5, 0, -1):` (stop is exclusive).",
        explanation: "The stop value is excluded in Python, so stepping down by `-1` stops one value past the target.",
      };
    }
    return {
      concept: "Use a counted `for` loop over a numeric range with explicit bounds.",
      syntax: "Structure: `for <name> in range(<start>, <stop_exclusive>[, <step>]):`.",
      example: "Example from 1 through 4: `for n in range(1, 5):` (stop `5` is excluded).",
      explanation: "`range()` includes the start value and stops just before the stop value, advancing by the step.",
    };
  }

  // for <vars> in enumerate(...)
  if (/^for\s+.+\s+in\s+enumerate\(/.test(trimmed)) {
    return {
      concept: "Loop through both each item's position and its value at the same time.",
      syntax: "Structure: `for <pos>, <item> in enumerate(<collection>):`.",
      example: "Example: `for pos, color in enumerate(colors):` yields `(0, colors[0])`, `(1, colors[1])`, …",
      explanation: "`enumerate()` pairs each element with its 0-based index so you do not have to manage a manual counter.",
    };
  }

  // for <var> in <iterable>
  if (/^for\s+.+\s+in\s+.+/.test(trimmed)) {
    return {
      concept: "Iterate directly over each element of the collection in order.",
      syntax: "Structure: `for <item> in <collection>:` — `in` connects the loop variable to the collection.",
      example: "Example: `for word in words:` visits every item from first to last.",
      explanation: "Direct `for ... in` iteration keeps the loop clear and avoids off-by-one indexing bugs.",
    };
  }

  // while <condition>
  if (/^while\s+/.test(trimmed)) {
    return {
      concept: "Use a condition-controlled loop when repetition continues until a condition turns False.",
      syntax: "Structure: `while <condition>:` — check the comparison direction and ending state.",
      example: "Example: `while remaining > 0:` stops once `remaining` drops to `0` or below.",
      explanation: "Python re-checks the `while` condition before every round, so make sure the body moves toward stopping.",
    };
  }

  // range(...) standalone
  match = trimmed.match(/^range\(([^)]*)\)$/);
  if (match) {
    const args = match[1].split(",").map((a) => a.trim()).filter(Boolean);
    if (args.length === 3 && args[2].startsWith("-")) {
      return {
        concept: "Build a downward sequence of numbers using start, exclusive stop, and a negative step.",
        syntax: "Use `range(<start>, <stop_exclusive>, <negative_step>)` with round parentheses `()`.",
        example: "Example: `range(3, 0, -1)` produces `3, 2, 1`.",
        explanation: "Without a negative step, `range()` counts upward and produces nothing when start exceeds stop.",
      };
    }
    return {
      concept: "Generate the exact sequence of integers the loop should step through.",
      syntax: "Call the range helper with round parentheses `()`, separating bounds with commas.",
      example: "Example: `range(1, 4)` produces `1, 2, 3` (the stop bound is excluded).",
      explanation: "Remember that Python's `range()` always includes `start` and excludes `stop`.",
    };
  }

  // def ...
  if (/^def\s+[A-Za-z_]\w*\s*\(/.test(trimmed)) {
    return {
      concept: "Define a reusable function with its name and parameter list.",
      syntax: "Structure: `def <name>(<params>):` with round parentheses around parameters.",
      example: "Example: `def greet(person):` declares a function accepting one input.",
      explanation: "The parameters inside `()` name the inputs the caller passes into the function body.",
    };
  }

  // return <expr>
  if (/^return\s+/.test(trimmed)) {
    return {
      concept: "Return the computed result back to the caller from inside the function.",
      syntax: "Structure: `return <expression>` (no colon at the end).",
      example: "Example: `return total` sends the stored answer out of the function.",
      explanation: "Returning passes data back so the caller can print it, store it, or combine it with later steps.",
    };
  }

  // try / except / finally / raise
  if (/^(try|except|finally|raise)\b/.test(trimmed)) {
    return {
      concept: "Handle unexpected errors cleanly using Python's exception-control block.",
      syntax: "Match the exception keyword to its role (`try:` wraps risky code, `except <Type>:` catches it, `finally:` always runs, `raise` triggers one).",
      example: "Example: `except ValueError:` runs only when a `ValueError` happens inside `try:`.",
      explanation: "Separating normal steps from error handling keeps the program from crashing with an unhandled traceback.",
    };
  }

  // Common method calls like .append(...), .get(...), .pop(...)
  match = trimmed.match(/^\.?([A-Za-z_]\w*)\((.*)\)$/);
  if (match) {
    const fn = match[1];
    return {
      concept: `Call the \`${fn}\` operation with round parentheses so Python executes it.`,
      syntax: `Use round brackets \`()\` around arguments for \`${fn}(…)\`, not square brackets \`[]\`.`,
      example: "Example: `len(items)` or `items.append(x)` passes the target inside `()`.",
      explanation: "In Python, function and method calls always use `()`, while indexing uses `[]`.",
    };
  }

  // List/dict indexing or slicing
  if (/^\[.*\]$/.test(trimmed)) {
    const isSlice = trimmed.includes(":");
    return {
      concept: isSlice
        ? "Extract a sub-sequence using Python slice notation."
        : "Look up an element by its position or key using square brackets.",
      syntax: isSlice
        ? "Structure: `[start:stop]` or `[start:stop:step]` (stop is excluded)."
        : "Structure: `[index]` (0-based; negative indices count from the end).",
      example: isSlice
        ? "Example: `nums[1:3]` returns elements at index `1` and `2`."
        : "Example: `nums[0]` gets the first element; `nums[-1]` gets the last.",
      explanation: "Square brackets index or slice a container; Python counts positions starting at `0`.",
    };
  }

  // Quoted string literal
  if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    return {
      concept: "Supply a text (string) literal wrapped in matching quotes.",
      syntax: "Keep matching quotes (`'...'` or `\"...\"`) and check exact spelling and casing.",
      example: "Example: `'ready'` is a string value, unlike a bare variable name `ready`.",
      explanation: "Without matching quotes, Python tries to look up the word as a variable name instead of literal text.",
    };
  }

  // Numeric literal
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    return {
      concept: "Choose the numeric value that matches the boundary, count, or index needed here.",
      syntax: "Write the number directly with no quotes so it remains numeric.",
      example: "Example: `0` starts a 0-based index or counter; `1` steps one item at a time.",
      explanation: "Check whether this slot expects a 0-based position, an exclusive upper bound, or an initial total.",
    };
  }

  // Plain variable identifier (e.g., index, total, target, trophy)
  if (/^[A-Za-z_]\w*$/.test(trimmed)) {
    const contextHint = blankLine
      ? `Re-read the surrounding line \`${blankLine.replace(/_{2,}/, "___")}\` and match the role this slot asks for.`
      : "Re-read what the surrounding expression expects—a position, a value, or the target.";
    return {
      concept: conceptContext
        ? `Match the slot to the concept: ${conceptContext}`
        : "Pick the variable that holds the specific role asked for by this line.",
      syntax: `Use an unquoted variable name that already exists in scope. ${contextHint}`,
      example: "Example: if a loop unpacks `for pos, item in enumerate(items):`, use `pos` for the location and `item` for the value.",
      explanation: "Each variable in scope tracks a distinct role (position vs. element vs. target); matching the right role produces the expected output.",
    };
  }

  // Generic expression fallback
  return {
    concept: conceptContext
      ? `Focus on the core idea: ${conceptContext}`
      : "Check what role this blank plays in the surrounding statement.",
    syntax: blankLine
      ? `Check the Python syntax needed in \`${blankLine.replace(/_{2,}/, "___")}\` (brackets, colons, quotes, operators).`
      : "Check Python punctuation, brackets `()` vs `[]`, colons `:`, and variable names.",
    example: "Compare how a similar working statement pairs its keyword, operator, and arguments.",
    explanation: "Combining the right construct and exact syntax allows the line to execute as intended.",
  };
}

export function hintTierForAttempt(attempts) {
  const n = Number(attempts);
  if (!Number.isFinite(n) || n <= 0) return null;
  if (n <= 1) return "concept";
  if (n === 2) return "syntax";
  if (n === 3) return "example";
  return "explanation";
}

export function synthesizeHintLadder(token, context = {}) {
  const authored = token?.hints && typeof token.hints === "object" ? token.hints : {};
  const generated = classifyAndSynthesize(token?.value, context);
  const ladder = {
    concept: authored.concept || generated.concept,
    syntax: authored.syntax || generated.syntax,
    example: authored.example || generated.example,
    explanation: authored.explanation || generated.explanation,
    authored: {
      concept: Boolean(authored.concept),
      syntax: Boolean(authored.syntax),
      example: Boolean(authored.example),
      explanation: Boolean(authored.explanation),
    },
  };
  return ladder;
}

export function resolveLadderHint(token, attempts, context = {}) {
  const tier = hintTierForAttempt(attempts);
  if (!tier) {
    return { tier: null, level: 0, text: "", distractorNote: "", revealed: false, ladder: null };
  }
  const ladder = synthesizeHintLadder(token, context);
  const level = HINT_TIERS.indexOf(tier) + 1;
  const distractorNote = String(context.chosenToken?.hint ?? context.distractorHint ?? "").trim();
  const baseText = ladder[tier];
  const revealed = tier === "explanation" && context.revealValue !== false && token?.value !== undefined;
  let text = baseText;

  // Keep distractor misconception feedback visible on early tiers without blocking escalation.
  if (distractorNote && level <= 2 && !baseText.includes(distractorNote)) {
    text = `${baseText} (${distractorNote})`;
  }
  if (revealed) {
    text = `${baseText} The token is: ${token.value}`;
  }

  return {
    tier,
    level,
    text,
    distractorNote,
    revealed,
    ladder,
  };
}

export function getHintForAttempt(token, attempts, context = {}) {
  return resolveLadderHint(token, attempts, context).text;
}
