import { useState } from 'react';

type Props = {
  onContinue?: () => void;
};

export function InteractiveNotebookLab({ onContinue }: Props) {
  const [secondAttached, setSecondAttached] = useState(false);
  const [notebookItems, setNotebookItems] = useState<number[]>([10, 20, 30]);
  const [isWriting, setIsWriting] = useState(false);
  const [hasWritten, setHasWritten] = useState(false);
  const [selectedPrediction, setSelectedPrediction] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  const handleAttachSecond = () => {
    setSecondAttached(true);
  };

  const handleWriteItem = () => {
    if (notebookItems.includes(40)) return;
    setIsWriting(true);
    setTimeout(() => {
      setNotebookItems([10, 20, 30, 40]);
      setIsWriting(false);
      setHasWritten(true);
    }, 700);
  };

  const handlePrediction = (answer: string) => {
    setSelectedPrediction(answer);
    setShowFeedback(true);
  };

  const handleReset = () => {
    setSecondAttached(false);
    setNotebookItems([10, 20, 30]);
    setIsWriting(false);
    setHasWritten(false);
    setSelectedPrediction(null);
    setShowFeedback(false);
  };

  return (
    <div className="interactive-lab notebook-lab" role="region" aria-label="Interactive Notebook Exhibit">
      <div className="lab-header">
        <span className="lab-badge">✦ HANDS-ON INVESTIGATION ✦</span>
        <h3>The Shared Notebook Experiment</h3>
        <p>Interact with the physical exhibit to discover why modifying a notebook under one name affects the other.</p>
      </div>

      <div className="lab-workspace">
        {/* The Pedestal and Notebook */}
        <div className="pedestal-stage">
          <div className="pedestal-spotlight" />
          
          <div className="pedestal-column">
            <div className="pedestal-plaque">
              <span>EXHIBIT 01 · OBJECT #4820</span>
            </div>

            {/* The Physical Notebook */}
            <div className={`museum-notebook ${isWriting ? 'notebook-writing' : ''} ${hasWritten ? 'notebook-updated' : ''}`}>
              <div className="notebook-spine" />
              <div className="notebook-body">
                <div className="notebook-header-line">
                  <span className="notebook-title">PYTHON LIST OBJECT</span>
                  <span className="notebook-id">id: 0x4820</span>
                </div>
                <div className="notebook-content-grid">
                  {notebookItems.map((item, idx) => (
                    <div
                      key={idx}
                      className={`notebook-cell ${item === 40 ? 'cell-newly-added' : ''}`}
                    >
                      <span className="cell-index">[{idx}]</span>
                      <strong className="cell-value">{item}</strong>
                    </div>
                  ))}
                  {isWriting && (
                    <div className="notebook-cell cell-animating">
                      <span className="cell-index">[3]</span>
                      <strong className="cell-value quill-writing">40</strong>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Attached Name Tags */}
            <div className="pedestal-nametags-area">
              {/* Tag 1: first */}
              <div className="interactive-nametag tag-first attached">
                <div className="tag-cord" />
                <div className="tag-body">
                  <span className="tag-pin">📌</span>
                  <strong className="tag-name">first</strong>
                </div>
                <span className="tag-caption">Points to Object #4820</span>
              </div>

              {/* Tag 2: second */}
              {secondAttached ? (
                <div className="interactive-nametag tag-second attached tag-animate-in">
                  <div className="tag-cord" />
                  <div className="tag-body">
                    <span className="tag-pin">📌</span>
                    <strong className="tag-name">second</strong>
                  </div>
                  <span className="tag-caption">Points to Object #4820</span>
                </div>
              ) : (
                <div className="interactive-nametag tag-second unattached">
                  <button
                    className="attach-tag-button"
                    onClick={handleAttachSecond}
                    aria-label="Attach second name tag to notebook"
                  >
                    + Attach <code>second</code> name tag
                  </button>
                  <span className="tag-hint">(Simulates <code>second = first</code>)</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action & Investigation Controls */}
        <div className="lab-controls-panel">
          <div className="step-card step-1">
            <span className="step-number">STEP 1</span>
            <h4>Attach a Second Name Tag</h4>
            <p>
              In Python, running <code>second = first</code> does not build a new list. It attaches another name tag to the very same object.
            </p>
            {!secondAttached && (
              <button className="button button-secondary control-btn" onClick={handleAttachSecond}>
                Attach 'second' tag →
              </button>
            )}
            {secondAttached && (
              <div className="step-done-badge">
                ✓ Two name tags are now attached to the same notebook!
              </div>
            )}
          </div>

          <div className={`step-card step-2 ${!secondAttached ? 'step-locked' : ''}`}>
            <span className="step-number">STEP 2</span>
            <h4>Write In The Notebook</h4>
            <p>
              Simulate <code>first.append(40)</code> to add an item into the notebook using the name <code>first</code>.
            </p>
            <button
              className="button button-primary control-btn"
              disabled={!secondAttached || hasWritten || isWriting}
              onClick={handleWriteItem}
            >
              {isWriting ? 'Writing 40 into pages...' : hasWritten ? '✓ 40 Added' : 'Write 40 into Notebook →'}
            </button>
          </div>

          {hasWritten && (
            <div className="step-card step-3 prediction-step">
              <span className="step-number">STEP 3 · MYSTERY DISCOVERY</span>
              <h4>What do you see when you inspect <code>second</code>?</h4>
              <p>
                We only used the name <code>first</code> to write <code>40</code>. What will <code>second</code> show now?
              </p>

              <div className="lab-prediction-options">
                <button
                  className={`option-btn ${selectedPrediction === 'unchanged' ? 'selected' : ''}`}
                  onClick={() => handlePrediction('unchanged')}
                >
                  <code>[10, 20, 30]</code> (Unchanged)
                </button>
                <button
                  className={`option-btn ${selectedPrediction === 'updated' ? 'selected' : ''}`}
                  onClick={() => handlePrediction('updated')}
                >
                  <code>[10, 20, 30, 40]</code> (Shows 40 too!)
                </button>
              </div>

              {showFeedback && (
                <div className={`lab-feedback ${selectedPrediction === 'updated' ? 'feedback-correct' : 'feedback-incorrect'}`}>
                  {selectedPrediction === 'updated' ? (
                    <div>
                      <strong>✦ Discovery Confirmed!</strong>
                      <p>
                        Exactly! Because <code>first</code> and <code>second</code> are two name tags pinned to the <em>very same notebook</em>, any ink added to the notebook is visible no matter which tag you look through!
                      </p>
                    </div>
                  ) : (
                    <div>
                      <strong>Take a closer look at the cords:</strong>
                      <p>
                        Both name tags have cords leading to the exact same notebook on the pedestal. There is only ONE notebook in memory! When you write <code>40</code> into it, <code>second</code> sees <code>[10, 20, 30, 40]</code>!
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="lab-footer">
        <button className="button button-secondary" onClick={handleReset}>
          ↺ Reset Experiment
        </button>
        {onContinue && (
          <button className="button button-primary" onClick={onContinue}>
            Continue Investigation →
          </button>
        )}
      </div>
    </div>
  );
}
