const records = [
  "Slot C2 - SUV",
  "Slot C3 - Jaguar",
  "Slot C4 - Hatchback",
  "Slot C5 - Coupe",
  "Slot D1 - Jaguar",
  "Slot D2 - SUV",
  "Slot D3 - Hatchback",
  "Slot D4 - Coupe",
  "Slot D5 - SUV",
  "Slot E1 - Hatchback",
  "Slot E2 - Coupe",
  "Slot E3 - Jaguar",
  "Slot E4 - Jaguar",
  "Slot E5 - SUV",
  "Slot F1 - Hatchback",
  "Slot F2 - Coupe",
  "Slot F3 - Jaguar",
  "Slot F4 - SUV",
  "Slot F5 - Hatchback",
  "Slot G1 - Coupe",
];

const screens = [...document.querySelectorAll("[data-screen]")];
const progress = [...document.querySelectorAll("[data-progress]")];
const footer = document.getElementById("footer-message");
const milestone = document.getElementById("milestone");
const walkthroughAnimation = document.getElementById("walkthrough-animation");

function showStage(index) {
  screens.forEach((screen, screenIndex) => {
    screen.hidden = screenIndex !== index;
  });
  walkthroughAnimation.classList.remove("is-playing");
  if (index === 3) {
    void walkthroughAnimation.offsetWidth;
    walkthroughAnimation.classList.add("is-playing");
  }
  progress.forEach((step, stepIndex) => {
    step.classList.toggle("active", stepIndex === index);
    step.classList.toggle("complete", stepIndex < index);
  });
  milestone.textContent = `STEP ${index + 1} OF 6`;
  footer.textContent = [
    "Five friends meet at the mall opening.",
    "Ram is finding the Jaguar parking slots.",
    "Nisha wins and explains the result.",
    "Nisha explains Regex.",
    "Help Nisha put her Python code in order.",
    "Ram checks what he learned about Regex.",
  ][index];
  document.querySelector(`[data-screen="${index}"] h1`)?.focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.getElementById("story-next").addEventListener("click", () => showStage(1));
document.querySelectorAll("[data-back]").forEach((button) => {
  button.addEventListener("click", () => showStage(Number(button.dataset.back)));
});
document.getElementById("regex-next").addEventListener("click", () => showStage(3));
document.getElementById("walkthrough-next").addEventListener("click", () => showStage(4));
const codingNext = document.getElementById("coding-next");
codingNext.disabled = true;
codingNext.addEventListener("click", () => showStage(5));

const recordsList = document.getElementById("records-list");
records.forEach((record) => {
  const item = document.createElement("li");
  item.textContent = record;
  recordsList.appendChild(item);
  const codingItem = document.createElement("li");
  codingItem.textContent = record;
  const codingRecords = document.getElementById("coding-records");
  if (codingRecords) codingRecords.appendChild(codingItem);
});

const chapter1CodeBank = document.getElementById("chapter1-code-blocks");
const chapter1Slots = [...document.querySelectorAll("#chapter1-code-drop .code-slot")];
const chapter1Feedback = document.getElementById("chapter1-builder-feedback");
const chapter1Output = document.getElementById("chapter1-builder-output");
const chapter1OutputText = document.getElementById("chapter1-builder-output-text");
let selectedChapter1Block = null;
let draggedChapter1Block = null;

function findChapter1Block(codeId) {
  return chapter1CodeBank.querySelector(`[data-code="${codeId}"]`)
    || document.querySelector(`#chapter1-code-drop [data-code="${codeId}"]`);
}

function clearChapter1Selection() {
  selectedChapter1Block = null;
  document.querySelectorAll("#chapter1-code-blocks .draggable-code, #chapter1-code-drop .draggable-code")
    .forEach((block) => block.classList.remove("selected"));
}

function placeChapter1Block(block, slot) {
  if (!block || !slot) return;
  const previous = slot.querySelector(".draggable-code");
  if (previous) chapter1CodeBank.append(previous);
  slot.replaceChildren();
  slot.append(block);
  slot.classList.add("filled");
  slot.setAttribute("aria-label", `Position ${Number(slot.dataset.slot) + 1}: ${block.innerText.trim()}`);
  clearChapter1Selection();
  chapter1Output.hidden = true;
  chapter1Feedback.textContent = `${chapter1Slots.filter((item) => item.querySelector(".draggable-code")).length} of ${chapter1Slots.length} blocks placed.`;
  chapter1Feedback.className = "feedback";
}

chapter1CodeBank.addEventListener("dragstart", (event) => {
  draggedChapter1Block = event.target.closest(".draggable-code");
  if (draggedChapter1Block) event.dataTransfer.setData("text/plain", draggedChapter1Block.dataset.code);
});
chapter1CodeBank.addEventListener("click", (event) => {
  const block = event.target.closest(".draggable-code");
  if (!block) return;
  clearChapter1Selection();
  selectedChapter1Block = block;
  block.classList.add("selected");
  chapter1Feedback.textContent = "Now tap a numbered space to place this block.";
});
chapter1CodeBank.addEventListener("keydown", (event) => {
  const block = event.target.closest(".draggable-code");
  if (block && (event.key === "Enter" || event.key === " ")) {
    event.preventDefault();
    block.click();
  }
});

chapter1Slots.forEach((slot) => {
  slot.tabIndex = 0;
  slot.setAttribute("role", "button");
  slot.setAttribute("aria-label", `Code position ${Number(slot.dataset.slot) + 1}, empty`);
  slot.addEventListener("dragover", (event) => {
    event.preventDefault();
    slot.classList.add("drop-ready");
  });
  slot.addEventListener("dragleave", () => slot.classList.remove("drop-ready"));
  slot.addEventListener("drop", (event) => {
    event.preventDefault();
    slot.classList.remove("drop-ready");
    placeChapter1Block(draggedChapter1Block || findChapter1Block(event.dataTransfer.getData("text/plain")), slot);
    draggedChapter1Block = null;
  });
  slot.addEventListener("click", () => {
    if (selectedChapter1Block) {
      placeChapter1Block(selectedChapter1Block, slot);
    } else if (slot.querySelector(".draggable-code")) {
      chapter1CodeBank.append(slot.querySelector(".draggable-code"));
      slot.classList.remove("filled");
      slot.innerHTML = `<span class="slot-number">${Number(slot.dataset.slot) + 1}</span><span class="slot-placeholder">Drop a code block here</span>`;
      chapter1Output.hidden = true;
      codingNext.disabled = true;
      chapter1Feedback.textContent = "Block returned. Choose a block and place it again.";
      chapter1Feedback.className = "feedback";
    }
  });
  slot.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      slot.click();
    }
  });
});

document.getElementById("reset-chapter1-builder").addEventListener("click", () => {
  document.querySelectorAll("#chapter1-code-drop .draggable-code").forEach((block) => chapter1CodeBank.append(block));
  chapter1Slots.forEach((slot, index) => {
    slot.classList.remove("filled", "drop-ready");
    slot.innerHTML = `<span class="slot-number">${index + 1}</span><span class="slot-placeholder">Drop a code block here</span>`;
  });
  clearChapter1Selection();
  chapter1Output.hidden = true;
  codingNext.disabled = true;
  document.getElementById("chapter1-builder-complete").textContent = "Solve the code puzzle to help Ram take his turn.";
  chapter1Feedback.textContent = "Your blocks are ready to be arranged.";
  chapter1Feedback.className = "feedback";
});

document.getElementById("check-chapter1-code").addEventListener("click", () => {
  const order = chapter1Slots.map((slot) => slot.querySelector(".draggable-code")?.dataset.code);
  if (order.some((code) => code === undefined)) {
    chapter1Feedback.textContent = "Place all ten blocks before running the code.";
    chapter1Feedback.className = "feedback error";
    return;
  }
  chapter1Output.hidden = false;
  if (order.join(",") === "0,1,2,3,4,5,6,7,8,9") {
    chapter1OutputText.textContent = "['C3', 'D1', 'E3', 'E4', 'F3']\n5";
    chapter1Feedback.textContent = "Correct! Nisha's program found all five Jaguar parking slots.";
    chapter1Feedback.className = "feedback success";
    document.getElementById("chapter1-builder-complete").textContent = "Nice work! Ram is ready for the quiz.";
    codingNext.disabled = false;
  } else {
    chapter1OutputText.textContent = "The program is not in the right order yet.";
    chapter1Feedback.textContent = "Not quite. Set up the variables before the loop, then search, extract, save, count, and print.";
    chapter1Feedback.className = "feedback error";
    document.getElementById("chapter1-builder-complete").textContent = "Keep arranging the blocks, then run Nisha's code again.";
    codingNext.disabled = true;
  }
});

const chapter1Quiz = document.getElementById("chapter1-quiz");
chapter1Quiz.addEventListener("submit", (event) => {
  event.preventDefault();
  const answers = ["word", "slots", "each"];
  const selected = answers.map((_, index) => chapter1Quiz.querySelector(`input[name="parking-q${index + 1}"]:checked`));
  const result = document.getElementById("chapter1-quiz-result");
  const completion = document.getElementById("chapter1-completion");
  completion.hidden = true;
  if (selected.some((answer) => !answer)) {
    result.textContent = "Choose one answer for each question first.";
    result.className = "quiz-result error";
    return;
  }
  const score = selected.reduce((total, answer, index) => total + Number(answer.value === answers[index]), 0);
  result.textContent = score === 3
    ? "Perfect! You understand how the Regex search, slot extraction, and counter work together. 3/3 correct."
    : `You got ${score}/3. Remember: search finds Jaguar, findall extracts the slot, and the counter adds one for each match.`;
  result.className = `quiz-result ${score === 3 ? "success" : ""}`;
  completion.hidden = score !== 3;
});

document.getElementById("reset-chapter1-quiz").addEventListener("click", () => {
  chapter1Quiz.reset();
  const result = document.getElementById("chapter1-quiz-result");
  result.textContent = "";
  result.className = "quiz-result";
  document.getElementById("chapter1-completion").hidden = true;
});

document.getElementById("answer-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const slots = document.getElementById("slots-answer").value
    .replace(/\s/g, "")
    .toUpperCase()
    .split(",")
    .filter(Boolean);
  const count = Number(document.getElementById("count-answer").value);
  const feedback = document.getElementById("answer-feedback");
  if (slots.join(",") === "C3,D1,E3,E4,F3" && count === 5) {
    feedback.textContent = "Correct! You found all five Jaguars.";
    feedback.className = "feedback success";
    document.getElementById("winner-next").hidden = false;
  } else {
    feedback.textContent = "Not quite. Check every record for Jaguar.";
    feedback.className = "feedback error";
  }
});

document.getElementById("winner-next").addEventListener("click", () => showStage(2));
