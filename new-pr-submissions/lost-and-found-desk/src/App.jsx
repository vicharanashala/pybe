
import { useState } from "react";
import "./App.css";

const chapters = [
  { id: 1, icon: "🏠", name: "Chapter 1" },
  { id: 2, icon: "📖", name: "Chapter 2" },
  { id: 3, icon: "☑️", name: "Chapter 3" },
  { id: 4, icon: "💻", name: "Chapter 4" },
  { id: 5, icon: "🏆", name: "Chapter 5" },
];
const questions = [
  {
    id: 1,
    title: "📦 Box 1: The First Clue",
    question:
      "Mia remembers that the missing teddy's tag starts with which letters?",
    options: [
      "TOY",
      "TED",
      "BAG",
      "BOX",
    ],
    correct: 1,
  },
  {
    id: 2,
    title: "📦 Box 2: The Number Mystery",
    question:
      "How many numbers should appear after the dash on the teddy's tag?",
    options: [
      "Two numbers",
      "Four numbers",
      "Three numbers",
      "Five numbers",
    ],
    correct: 2,
  },
  {
    id: 3,
    title: "📦 Box 3: The Strange Tag",
    question:
      "Mia finds a tag marked TED-123A. Should she accept it as the teddy's tag?",
    options: [
      "Yes, because it starts with TED",
      "Yes, because it has three numbers",
      "No, because it contains an extra letter",
      "No, because it has a dash",
    ],
    correct: 2,
  },
  {
    id: 4,
    title: "📦 Box 4: The Final Discovery",
    question:
      "Mia checks four tags. Only one follows all the clues. Which tag belongs to the missing teddy?",
    options: [
      "TED-12",
      "TED-123",
      "TED-1234",
      "TOY-123",
    ],
    correct: 1,
  },
];


// CHAPTER 5 QUESTIONS

const chapter5Questions = [
  {
    question: "Which module is used for Regex in Python?",
    options: ["math", "re", "random", "string"],
    answer: 1,
  },
  {
    question: "Which symbol is used to match digits?",
    options: ["\\w", "\\s", "\\d", "\\a"],
    answer: 2,
  },
  {
    question: "Which function searches for a pattern anywhere in a string?",
    options: ["re.search()", "re.match()", "re.find()", "re.check()"],
    answer: 0,
  },
  {
    question: "Which function returns all matches?",
    options: ["re.search()", "re.findall()", "re.match()", "re.fullmatch()"],
    answer: 1,
  },
  {
    question: "What does the + symbol mean in Regex?",
    options: ["Zero or more", "Exactly one", "One or more", "End of string"],
    answer: 2,
  },
  {
    question: "Which function checks whether the entire string matches?",
    options: ["re.search()", "re.findall()", "re.match()", "re.fullmatch()"],
    answer: 3,
  },
];

function App() {
  const [activeChapter, setActiveChapter] = useState(1);
  const [answers, setAnswers] = useState({});
  const [chapter5Answers, setChapter5Answers] = useState({});

  const score = questions.filter(
    (question) => answers[question.id] === question.correct
  ).length;

  const chapter5Score = chapter5Questions.filter(
    (question, index) => chapter5Answers[index] === question.answer
  ).length;

  return (
    <div className="app">

      {/* NAVIGATION BAR */}

      <header className="navbar">
        <div className="brand">
          <div className="brand-icon">🔍</div>

          <div className="brand-text">
            <h2>Lost-and-Found Desk</h2>
            <p>Regular Expressions</p>
          </div>
        </div>

        <nav className="chapter-nav">
          {chapters.map((chapter) => (
            <button
              key={chapter.id}
              className={`chapter-btn ${
                activeChapter === chapter.id ? "active" : ""
              }`}
              onClick={() => setActiveChapter(chapter.id)}
            >
              <span>{chapter.icon}</span>
              {chapter.name}
            </button>
          ))}
        </nav>
      </header>

      {/* CHAPTER 1 - HOMEPAGE */}

      {activeChapter === 1 && (
        <main className="hero">
          <div className="hero-content">
            <h1>Lost-and-Found Desk</h1>

            <div className="yellow-line"></div>

            <h2>Regular Expressions</h2>

            <p className="tagline">
              Search. Find. Learn!
            </p>

            <div className="description">
              <span className="search-icon">🔍</span>

              <p>
                A mysterious lost-and-found desk,
                a forgotten pattern, and a regex adventure!
              </p>
            </div>
          </div>

          <div className="bottom-wave"></div>
        </main>
      )}

      {/* CHAPTER 2 - MYSTERY OF THE MISSING TEDDY */}

      {activeChapter === 2 && (
        <main className="chapter2-page">
          <div className="chapter2-content">

            <div className="teddy-picture">
              <div className="teddy-photo">
                🧸
              </div>

              <div className="attention-marks">
                ✨
              </div>
            </div>

            <div className="chapter2-details">
              <div className="chapter-ribbon">
                📖 Chapter 2
              </div>

              <h1>
                The Mystery of the Missing Teddy
              </h1>

              <div className="story-underline"></div>

              <div className="story-description">
                <p>
                  🧸 One sunny morning, Mia arrives at the
                  Lost-and-Found Desk and discovers that her
                  favourite teddy bear has disappeared!
                </p>

                <p>
                  🔍 She notices a mysterious tag left behind
                  near the empty box.
                </p>

                <p>
                  🦊 Her clever friend Pip finds a small note
                  saying that the teddy was moved somewhere
                  inside the school.
                </p>

                <p>
                  📦 Professor Byte reveals that several
                  similar item tags were collected that morning.
                </p>

                <p>
                  🕵️ Mia must examine the clues carefully
                  and identify the correct tag before sunset.
                </p>

                <p className="story-ending">
                  Can you help Mia and Pip find their missing
                  teddy before it's too late?
                </p>
              </div>

              <div className="clue-section">
                <h2>🔎 Mystery Clues</h2>

                <div className="clue-list">
                  <div className="clue-item">
                    <span>🔖</span>
                    <p>
                      The missing teddy's tag begins with
                      <b> TED</b>.
                    </p>
                  </div>

                  <div className="clue-item">
                    <span>🔢</span>
                    <p>
                      The tag contains exactly three numbers
                      after a dash.
                    </p>
                  </div>

                  <div className="clue-item">
                    <span>📜</span>
                    <p>
                      The tag has no extra letters or numbers.
                    </p>
                  </div>

                  <div className="clue-item">
                    <span>🧩</span>
                    <p>
                      Only one tag matches all three clues!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="chapter2-wave"></div>
        </main>
      )}

      {/* CHAPTER 3 - FOUR MYSTERY BOXES */}

      {activeChapter === 3 && (
        <main className="chapter3-page">

          <div className="chapter3-heading">
            <span>🔎 CHAPTER 3 — THE FOUR MYSTERY BOXES</span>

            <h1>Help Mia Find the Teddy!</h1>

            <p>
              Mia found four mystery boxes. Solve each question
              to discover the secret clues hidden inside!
            </p>
          </div>

          <div className="question-grid">

            {questions.map((question) => (
              <div className="question-box" key={question.id}>

                <h3>{question.title}</h3>

                <p>{question.question}</p>

                <div className="options-list">
                  {question.options.map((option, index) => {
                    const isSelected =
                      answers[question.id] === index;

                    const isCorrect =
                      index === question.correct;

                    return (
                      <button
                        key={index}
                        className={`answer-option ${
                          isSelected
                            ? isCorrect
                              ? "correct-answer"
                              : "wrong-answer"
                            : ""
                        }`}
                        onClick={() =>
                          setAnswers((previous) => ({
                            ...previous,
                            [question.id]: index,
                          }))
                        }
                      >
                        <span>{option}</span>

                        {isSelected && isCorrect && (
                          <span className="correct-mark">✓</span>
                        )}

                        {isSelected && !isCorrect && (
                          <span className="wrong-mark">✗</span>
                        )}
                      </button>
                    );
                  })}
                </div>

              </div>
            ))}

          </div>

          <div className="quiz-result">
            {Object.keys(answers).length === 4 && (
              <div>
                <h2>
                  🎉 You solved {score} out of 4 questions!
                </h2>

                {score === 4 ? (
                  <p>🏆 Excellent! You found all the clues!</p>
                ) : (
                  <p>
                    Keep trying! You can change your answers
                    and solve the mystery.
                  </p>
                )}
              </div>
            )}
          </div>

        </main>
      )}

      {/* CHAPTER 4 - PYTHON REGEX THEORY */}

      {activeChapter === 4 && (
        <main className="chapter4-page">

          <h1 className="chapter4-heading">
            Python Regex – Beginner Theory
          </h1>

          <p className="chapter4-subtitle">
            Learn the basics of Regular Expressions and how they help
            find and validate information.
          </p>

          <div className="chapter4-grid">

            <div className="chapter4-card">
              <h2>1. What is Regex?</h2>

              <p>
                Regex stands for Regular Expression. It is used to
                search, identify and match patterns in text.
              </p>

              <pre>{`re.search(pattern, text)`}</pre>

              <p><b>Example:</b> Search for the word "watch".</p>

              <pre>{`import re
re.search("watch", "Lost watch")`}</pre>
            </div>

            <div className="chapter4-card">
              <h2>2. Python re Module</h2>

              <p>
                Python provides a built-in module called <b>re</b>
                for working with regular expressions.
              </p>

              <pre>{`import re`}</pre>

              <p><b>Example:</b></p>

              <pre>{`import re
text = "Lost blue bag"
result = re.search("blue", text)
print(result)`}</pre>
            </div>

            <div className="chapter4-card">
              <h2>3. Keyword Searching</h2>

              <p>
                Keyword searching helps users find lost items by
                entering important words related to an item.
              </p>

              <pre>{`re.search("phone", "Lost phone")`}</pre>

              <p>
                The search checks whether the keyword exists
                in the given text.
              </p>
            </div>

            <div className="chapter4-card">
              <h2>4. Finding All Matches</h2>

              <p>
                The <b>findall()</b> function returns all matching
                patterns found in a string.
              </p>

              <pre>{`import re
text = "2 bags and 3 books"
result = re.findall(r"\\d+", text)
print(result)`}</pre>

              <p><b>Output:</b></p>

              <pre>{`['2', '3']`}</pre>
            </div>

            <div className="chapter4-card">
              <h2>5. Information Validation</h2>

              <p>
                Regex can check whether information follows a
                required format, such as a 10-digit mobile number.
              </p>

              <pre>{`import re
number = "9876543210"
result = re.fullmatch(r"[6-9]\\d{9}", number)
print(bool(result))`}</pre>

              <p><b>Output:</b></p>

              <pre>{`True`}</pre>
            </div>

            <div className="chapter4-card">
              <h2>6. Basic Regex Symbols</h2>

              <p>Some commonly used Regex symbols:</p>

              <ul>
                <li><b>{"\\d"}</b> – Matches a digit</li>
                <li><b>{"\\w"}</b> – Matches a word character</li>
                <li><b>+</b> – One or more occurrences</li>
                <li><b>*</b> – Zero or more occurrences</li>
                <li><b>{"{n}"}</b> – Exactly n occurrences</li>
                <li><b>^</b> – Beginning of a string</li>
                <li><b>$</b> – End of a string</li>
                <li><b>[6-9]</b> – Matches a digit from 6 to 9</li>
              </ul>
            </div>

          </div>
        </main>
      )}

      {/* CHAPTER 5 - TECHNICAL REGEX QUIZ */}

      {activeChapter === 5 && (
        <main className="chapter5-page">

          <h1 className="chapter5-heading">
            Technical Regex Quiz
          </h1>

          <p className="chapter5-subtitle">
            Test your knowledge of Python Regular Expressions.
          </p>

          <div className="score-container">
          <div className="score-details">
  <span>Correct Answers</span>
  <span>{chapter5Score} / 6</span>
</div>

<div className="score-track">
  <div
    className="score-fill"
    style={{
      width: `${(chapter5Score / 6) * 100}%`,
    }}
  ></div>
</div>
</div>

          <div className="chapter5-question-grid">

            {chapter5Questions.map((question, index) => (
              <div className="chapter5-question-box" key={index}>

                <h3>
                  {index + 1}. {question.question}
                </h3>

                <div className="chapter5-options">

                  {question.options.map((option, optionIndex) => {
                    const answered =
                      chapter5Answers[index] !== undefined;

                    const isCorrect =
                      optionIndex === question.answer;

                    const isSelected =
                      chapter5Answers[index] === optionIndex;

                    return (
                      <button
                        key={optionIndex}
                        className={`chapter5-option ${
                          answered && isCorrect
                            ? "correct-answer"
                            : ""
                        } ${
                          answered && isSelected && !isCorrect
                            ? "wrong-answer"
                            : ""
                        }`}
                        onClick={() => {
                          if (!answered) {
                            setChapter5Answers((previous) => ({
                              ...previous,
                              [index]: optionIndex,
                            }));
                          }
                        }}
                        disabled={answered}
                      >
                        {option}

                        {answered && isCorrect && (
                          <span className="correct-mark"> ✓</span>
                        )}

                        {answered && isSelected && !isCorrect && (
                          <span className="wrong-mark"> ✗</span>
                        )}
                      </button>
                    );
                  })}

                </div>
              </div>
            ))}

          </div>

          {/* CHAPTER 5 RESULT */}

          {Object.keys(chapter5Answers).length === 6 && (
            <div className="chapter5-result">

              <h2>
                Your Score: {chapter5Score} / 6
              </h2>

              <p>
                {chapter5Score >= 4
                  ? "Excellent work! You understand the basics of Regex."
                  : "Keep practising! Review the theory and try again."}
              </p>

              <button
                className="retry-button"
                onClick={() => setChapter5Answers({})}
              >
                Try Again
              </button>

            </div>
          )}

        </main>
      )}

    </div>
  );
}

export default App;
