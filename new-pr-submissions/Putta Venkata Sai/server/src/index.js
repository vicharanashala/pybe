import express from 'express';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3741;

app.use(cors());
app.use(express.json());

// ─── Quiz endpoint: validate answers ─────────────────────────────────────────
app.post('/api/quiz', (req, res) => {
  const { questionId, answer } = req.body;
  const answers = {
    q1: 'b', // Python creates the default list once at function definition
    q2: 'c', // Use None as default, create list inside function
    q3: 'b', // The list accumulates items across calls
    q4: 'a', // lunchbox=None
    q5: 'c', // Because mutable objects retain modifications
  };
  const correct = answers[questionId];
  if (!correct) return res.status(404).json({ error: 'Question not found' });
  const isCorrect = answer === correct;
  res.json({ correct: isCorrect, correctAnswer: correct });
});

app.listen(PORT, () => {
  console.log(`🍱 Lunchbox server listening on http://localhost:${PORT}`);
});

