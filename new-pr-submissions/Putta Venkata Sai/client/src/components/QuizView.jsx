// QuizView.jsx — 5-question quiz with API-validated answers
import { useState } from 'react';

const QUESTIONS = [
  {
    id: 'q1',
    text: 'When does Python create the default list in def pack_lunch(snack, lunchbox=[])?',
    options: [
      { key: 'a', text: 'Every time pack_lunch() is called without a lunchbox argument' },
      { key: 'b', text: 'Once, when Python first reads and executes the def statement' },
      { key: 'c', text: 'Only the very first time the file is imported' },
      { key: 'd', text: 'Never — Python always creates a new list lazily on demand' },
    ],
    explanation: {
      correct: '✅ Exactly! Python evaluates default argument expressions once at function definition time — not on each call.',
      wrong: '❌ Python creates the default list once at the def statement, not each call. That\'s the root of the bug.',
    },
  },
  {
    id: 'q2',
    text: 'What is the correct fix to ensure a fresh list is created on every call?',
    options: [
      { key: 'a', text: 'def pack_lunch(snack, lunchbox=list()):  — using list() as default' },
      { key: 'b', text: 'def pack_lunch(snack, lunchbox=()):  — using an empty tuple' },
      { key: 'c', text: 'def pack_lunch(snack, lunchbox=None): then if lunchbox is None: lunchbox = []' },
      { key: 'd', text: 'def pack_lunch(snack, lunchbox={}):  — using a dict instead' },
    ],
    explanation: {
      correct: '✅ Perfect! Using None as a sentinel and creating the list inside the function body is the standard Python idiom.',
      wrong: '❌ The correct fix uses None as a sentinel value. list() as a default has the same problem as [] — it\'s evaluated once!',
    },
  },
  {
    id: 'q3',
    text: 'Leo calls pack_lunch("Apple"), then pack_lunch("Sandwich") using the buggy version. What does the second call return?',
    options: [
      { key: 'a', text: "['Sandwich'] — only the new snack" },
      { key: 'b', text: "['Apple', 'Sandwich'] — both snacks, since the list was retained" },
      { key: 'c', text: 'An error — Python detects the mutation' },
      { key: 'd', text: "[] — the list resets before each append" },
    ],
    explanation: {
      correct: '✅ Right! The shared list is modified in place, so it retains all previously appended items.',
      wrong: '❌ The buggy version reuses the same list. After two calls it contains both items.',
    },
  },
  {
    id: 'q4',
    text: 'Which function signature is safest when you want an optional list parameter?',
    options: [
      { key: 'a', text: 'def fn(items=None)' },
      { key: 'b', text: 'def fn(items=[])' },
      { key: 'c', text: 'def fn(items=list())' },
      { key: 'd', text: 'def fn(items={})' },
    ],
    explanation: {
      correct: '✅ None is immutable and serves as a safe sentinel. Create the real list inside the function.',
      wrong: '❌ Only None is safe here. list() has the same issue as [] — evaluated once at definition.',
    },
  },
  {
    id: 'q5',
    text: 'Why do mutable default arguments cause this issue but immutable ones (like 0 or "") do not?',
    options: [
      { key: 'a', text: 'Python treats lists specially and clears them between calls' },
      { key: 'b', text: 'Immutable defaults are evaluated each time the function is called' },
      { key: 'c', text: 'Immutable objects cannot be changed in place, so sharing them causes no visible side effect' },
      { key: 'd', text: 'Lists are stored in a different memory region from other defaults' },
    ],
    explanation: {
      correct: '✅ Spot on! You can\'t do 0 += 1 on the default — operations on immutables always produce new objects, so the shared default is never modified.',
      wrong: '❌ Immutable defaults are still shared, but since you can\'t modify them in-place, there\'s no visible problem.',
    },
  },
];

export default function QuizView() {
  const [answers, setAnswers] = useState({}); // { qId: { selected, correct, correctAnswer } }
  const [loading, setLoading] = useState({});
  const [finished, setFinished] = useState(false);

  const score = Object.values(answers).filter(a => a.correct).length;

  async function pickAnswer(qId, key) {
    if (answers[qId]) return; // already answered
    setLoading(l => ({ ...l, [qId]: true }));
    try {
      const res = await fetch('/api/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ questionId: qId, answer: key }),
      });
      const data = await res.json();
      setAnswers(a => ({ ...a, [qId]: { selected: key, correct: data.correct, correctAnswer: data.correctAnswer } }));
    } catch {
      // offline fallback — validate client-side using local map
      const localAnswers = { q1: 'b', q2: 'c', q3: 'b', q4: 'a', q5: 'c' };
      const correctAnswer = localAnswers[qId];
      setAnswers(a => ({ ...a, [qId]: { selected: key, correct: key === correctAnswer, correctAnswer } }));
    }
    setLoading(l => ({ ...l, [qId]: false }));
  }

  const allAnswered = QUESTIONS.every(q => answers[q.id]);

  function getOptionClass(qId, optKey) {
    const ans = answers[qId];
    if (!ans) return '';
    if (ans.selected === optKey) return ans.correct ? 'correct' : 'wrong';
    if (!ans.correct && ans.correctAnswer === optKey) return 'reveal-correct';
    return '';
  }

  return (
    <div>
      <div className="callout info mb-2">
        <span className="callout-icon">📝</span>
        <span>Test your understanding! Select an answer for each question. Answers are checked via the backend server (falls back to client-side check if offline).</span>
      </div>

      {QUESTIONS.map((q, idx) => {
        const ans = answers[q.id];
        return (
          <div key={q.id} className="quiz-question">
            <p>{idx + 1}. {q.text}</p>
            <div className="quiz-options">
              {q.options.map(opt => (
                <div
                  key={opt.key}
                  className={`quiz-option ${getOptionClass(q.id, opt.key)} ${ans ? 'answered' : ''}`}
                  onClick={() => !loading[q.id] && pickAnswer(q.id, opt.key)}
                  style={{ cursor: ans ? 'default' : 'pointer' }}
                >
                  <span className="quiz-option-key">{opt.key})</span>
                  <span>{opt.text}</span>
                </div>
              ))}
            </div>
            {ans && (
              <div className={`quiz-feedback ${ans.correct ? 'correct' : 'wrong'}`}>
                {ans.correct ? q.explanation.correct : q.explanation.wrong}
              </div>
            )}
          </div>
        );
      })}

      {allAnswered && !finished && (
        <button className="btn btn-primary" onClick={() => setFinished(true)}>
          📊 See my score
        </button>
      )}

      {finished && (
        <div className="quiz-score" style={{ animation: 'fadeSlide 0.4s ease' }}>
          <div style={{ fontSize: '2.5rem' }}>
            {score === 5 ? '🏆' : score >= 3 ? '🎉' : '📚'}
          </div>
          <h3>{score} / {QUESTIONS.length}</h3>
          <p>
            {score === 5
              ? 'Perfect score! You have fully mastered mutable default arguments. Guido would be proud!'
              : score >= 3
              ? 'Great understanding! Review the story or concept tab for the ones you missed.'
              : 'Keep at it! Re-read the story and concept sections, then try again.'}
          </p>
          {score < 5 && (
            <button className="btn btn-secondary mt-2"
                    onClick={() => { setAnswers({}); setFinished(false); }}>
              🔄 Try again
            </button>
          )}
        </div>
      )}
    </div>
  );
}

