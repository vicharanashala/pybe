import { useState } from 'react';

type Props = {
  onContinue?: () => void;
};

export function InteractiveReassignmentLab({ onContinue }: Props) {
  const [tagPosition, setTagPosition] = useState<'pedestal1' | 'pedestal2'>('pedestal1');
  const [isMovingTag, setIsMovingTag] = useState(false);
  const [pedestal1Items, setPedestal1Items] = useState<number[]>([10, 20]);
  const [pedestal2Items, setPedestal2Items] = useState<number[]>([100, 200]);
  const [isMutating, setIsMutating] = useState(false);
  const [selectedPrediction, setSelectedPrediction] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);

  const handleReassign = () => {
    setIsMovingTag(true);
    setTimeout(() => {
      setTagPosition('pedestal2');
      setIsMovingTag(false);
    }, 750);
  };

  const handleMutate = () => {
    setIsMutating(true);
    setTimeout(() => {
      if (tagPosition === 'pedestal1') {
        if (!pedestal1Items.includes(30)) {
          setPedestal1Items([...pedestal1Items, 30]);
        }
      } else {
        if (!pedestal2Items.includes(300)) {
          setPedestal2Items([...pedestal2Items, 300]);
        }
      }
      setIsMutating(false);
    }, 600);
  };

  const handlePrediction = (answer: string) => {
    setSelectedPrediction(answer);
    setShowFeedback(true);
  };

  const handleReset = () => {
    setTagPosition('pedestal1');
    setIsMovingTag(false);
    setPedestal1Items([10, 20]);
    setPedestal2Items([100, 200]);
    setIsMutating(false);
    setSelectedPrediction(null);
    setShowFeedback(false);
  };

  return (
    <div className="interactive-lab reassignment-lab" role="region" aria-label="Interactive Reassignment Chamber Exhibit">
      <div className="lab-header">
        <span className="lab-badge">✦ HANDS-ON INVESTIGATION ✦</span>
        <h3>The Reassignment Chamber</h3>
        <p>
          Moving a variable name tag to a brand-new object is completely different from modifying the contents of an existing object.
        </p>
      </div>

      <div className="lab-workspace">
        {/* Two Pedestals Arena */}
        <div className="two-pedestals-stage">
          {/* Pedestal 1 */}
          <div className={`pedestal-bay bay-1 ${tagPosition === 'pedestal1' ? 'bay-active' : ''}`}>
            <div className="bay-plaque">PEDESTAL 01 · OBJECT #7100</div>
            <div className="pedestal-display-case">
              <div className="glass-reflection" />
              <div className={`pedestal-notebook ${isMutating && tagPosition === 'pedestal1' ? 'notebook-writing' : ''}`}>
                <span className="notebook-cover-title">LIST OBJECT #7100</span>
                <div className="notebook-items">
                  [{pedestal1Items.join(', ')}]
                </div>
                <span className="notebook-status">
                  {tagPosition === 'pedestal2' ? 'Untouched on original pedestal' : 'Currently labelled by "a"'}
                </span>
              </div>
            </div>

            {/* Tag Slot on Pedestal 1 */}
            <div className="pedestal-tag-dock">
              {tagPosition === 'pedestal1' && !isMovingTag && (
                <div className="interactive-nametag tag-a attached">
                  <div className="tag-cord" />
                  <div className="tag-body">
                    <span className="tag-pin">📌</span>
                    <strong className="tag-name">a</strong>
                  </div>
                  <span className="tag-caption">Points to #7100</span>
                </div>
              )}
            </div>
          </div>

          {/* Airborne animation path between pedestals */}
          <div className="pedestals-connector">
            {isMovingTag && (
              <div className="airborne-tag-glider">
                <span className="glider-label">Moving tag "a" ...</span>
                <span className="glider-arrow">➔➔➔</span>
              </div>
            )}
            <div className="connector-wire" />
          </div>

          {/* Pedestal 2 */}
          <div className={`pedestal-bay bay-2 ${tagPosition === 'pedestal2' ? 'bay-active' : ''}`}>
            <div className="bay-plaque">PEDESTAL 02 · OBJECT #8250</div>
            <div className="pedestal-display-case">
              <div className="glass-reflection" />
              <div className={`pedestal-notebook ${isMutating && tagPosition === 'pedestal2' ? 'notebook-writing' : ''}`}>
                <span className="notebook-cover-title">LIST OBJECT #8250</span>
                <div className="notebook-items">
                  [{pedestal2Items.join(', ')}]
                </div>
                <span className="notebook-status">
                  {tagPosition === 'pedestal2' ? 'Now labelled by "a"' : 'Awaiting variable assignment'}
                </span>
              </div>
            </div>

            {/* Tag Slot on Pedestal 2 */}
            <div className="pedestal-tag-dock">
              {tagPosition === 'pedestal2' && !isMovingTag && (
                <div className="interactive-nametag tag-a attached tag-animate-in">
                  <div className="tag-cord" />
                  <div className="tag-body">
                    <span className="tag-pin">📌</span>
                    <strong className="tag-name">a</strong>
                  </div>
                  <span className="tag-caption">Points to #8250</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Controls Panel */}
        <div className="lab-controls-panel">
          <div className="step-card step-1">
            <span className="step-number">ACTION 1 · REASSIGNMENT</span>
            <h4>Move the Name Tag (Reassignment)</h4>
            <p>
              Run <code>a = [100, 200]</code>. In Python, the <code>=</code> operator detaches the name tag <code>a</code> and pins it to the object on Pedestal 2.
            </p>
            <button
              className="button button-primary control-btn"
              disabled={tagPosition === 'pedestal2' || isMovingTag}
              onClick={handleReassign}
            >
              {isMovingTag ? 'Moving Name Tag...' : tagPosition === 'pedestal2' ? '✓ Name Tag Moved to Pedestal 2' : 'Run a = [100, 200] (Reassign) →'}
            </button>
          </div>

          <div className="step-card step-2">
            <span className="step-number">ACTION 2 · MUTATION</span>
            <h4>Write In-Place into Current Notebook (Mutation)</h4>
            <p>
              Run <code>a.append(...)</code>. This does NOT move the tag. It writes ink into whichever notebook <code>a</code> currently points to.
            </p>
            <button
              className="button button-secondary control-btn"
              disabled={isMutating}
              onClick={handleMutate}
            >
              {isMutating ? 'Writing into notebook...' : 'Run a.append(...) (Mutate In-Place) →'}
            </button>
          </div>

          {tagPosition === 'pedestal2' && (
            <div className="step-card step-3 prediction-step">
              <span className="step-number">STEP 3 · MYSTERY DISCOVERY</span>
              <h4>What happened to the notebook on Pedestal 1?</h4>
              <p>Look closely at Pedestal 01 (Object #7100) after moving tag <code>a</code>:</p>

              <div className="lab-prediction-options">
                <button
                  className={`option-btn ${selectedPrediction === 'untouched' ? 'selected' : ''}`}
                  onClick={() => handlePrediction('untouched')}
                >
                  It stayed completely untouched: <code>[{pedestal1Items.join(', ')}]</code>
                </button>
                <button
                  className={`option-btn ${selectedPrediction === 'erased' ? 'selected' : ''}`}
                  onClick={() => handlePrediction('erased')}
                >
                  It was overwritten or changed
                </button>
              </div>

              {showFeedback && (
                <div className={`lab-feedback ${selectedPrediction === 'untouched' ? 'feedback-correct' : 'feedback-incorrect'}`}>
                  {selectedPrediction === 'untouched' ? (
                    <div>
                      <strong>✦ Discovery Confirmed!</strong>
                      <p>
                        Exactly! Reassignment (<code>=</code>) only changes where the name tag points. It does <em>not</em> alter or erase the object that was previously tagged!
                      </p>
                    </div>
                  ) : (
                    <div>
                      <strong>Check Pedestal 1:</strong>
                      <p>
                        Notice the notebook on Pedestal 1 still has <code>[{pedestal1Items.join(', ')}]</code>! Reassignment only moves the label; the object itself was never touched.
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
          ↺ Reset Pedestals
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
