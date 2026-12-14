// App.jsx — The Lunchbox That Never Forgets
// Author: Putta Venkata Sai
// Concept: Python Mutable Default Arguments

import { useState } from 'react';
import StoryView from './components/StoryView.jsx';
import ConceptView from './components/ConceptView.jsx';
import QuizView from './components/QuizView.jsx';

const TABS = [
  { id: 'story',   label: '📖 Story',   desc: 'Read Leo\'s story' },
  { id: 'concept', label: '🧠 Concept', desc: 'Understand the rule' },
  { id: 'quiz',    label: '📝 Quiz',    desc: 'Test yourself' },
];

export default function App() {
  const [tab, setTab] = useState('story');

  const progress = { story: 33, concept: 66, quiz: 100 };

  return (
    <div className="app">
      <header className="header">
        <span className="header-icon">🍱</span>
        <div className="header-text">
          <h1>The Lunchbox That Never Forgets</h1>
          <p>Python Mutable Default Arguments · An interactive story by Putta Venkata Sai</p>
        </div>
        <nav className="header-nav">
          {TABS.map(t => (
            <button
              key={t.id}
              className={`nav-btn${tab === t.id ? ' active' : ''}`}
              onClick={() => setTab(t.id)}
              title={t.desc}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="main">
        {/* Progress bar */}
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress[tab]}%` }} />
        </div>

        {/* Mobile tab pills */}
        <div className="step-nav">
          {TABS.map(t => (
            <button
              key={t.id}
              className={`step-pill${tab === t.id ? ' active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'story'   && <StoryView onNavigateTab={setTab} />}
        {tab === 'concept' && <ConceptView />}
        {tab === 'quiz'    && <QuizView />}
      </main>

      <footer style={{
        textAlign: 'center',
        padding: '1.5rem',
        fontSize: '0.8rem',
        color: 'var(--text-light)',
        borderTop: '1px solid var(--border)',
        background: 'var(--orange-50)',
      }}>
        <span>🍱 The Lunchbox That Never Forgets</span>
        &nbsp;·&nbsp;
        <span>Python Mutable Default Arguments</span>
      </footer>
    </div>
  );
}
