import { useState } from 'react';

type Props = {
  onContinue?: () => void;
};

export function InteractivePhotocopierLab({ onContinue }: Props) {
  const [isCopying, setIsCopying] = useState(false);
  const [hasCopied, setHasCopied] = useState(false);
  const [innerList0, setInnerList0] = useState<number[]>([1, 2]);
  const [innerList1] = useState<number[]>([3, 4]);
  const [copiedOuterItems, setCopiedOuterItems] = useState<string[]>(['[0]', '[1]']);
  const [selectedObservation, setSelectedObservation] = useState<string | null>(null);

  const handleCopy = () => {
    setIsCopying(true);
    setTimeout(() => {
      setIsCopying(false);
      setHasCopied(true);
    }, 850);
  };

  const handleMutateInner = () => {
    if (innerList0.includes(99)) return;
    setInnerList0([1, 2, 99]);
  };

  const handleAddOuter = () => {
    if (copiedOuterItems.length > 2) return;
    setCopiedOuterItems(['[0]', '[1]', 'NEW ITEM 5']);
  };

  const handleReset = () => {
    setIsCopying(false);
    setHasCopied(false);
    setInnerList0([1, 2]);
    setCopiedOuterItems(['[0]', '[1]']);
    setSelectedObservation(null);
  };

  return (
    <div className="interactive-lab photocopier-lab" role="region" aria-label="Interactive Photocopier Exhibit">
      <div className="lab-header">
        <span className="lab-badge">✦ HANDS-ON INVESTIGATION ✦</span>
        <h3>The Museum Photocopier (.copy())</h3>
        <p>
          Discover what happens when you photocopy a list containing nested lists. Does it duplicate everything, or just the outer container?
        </p>
      </div>

      <div className="lab-workspace">
        {/* Machine & Visual Memory Arena */}
        <div className="photocopier-stage">
          {/* Photocopier Machine Frame */}
          <div className="machine-chassis">
            <div className="machine-top">
              <span className="machine-label">MUSEUM PHOTOCOPIER · MODEL .copy()</span>
              <div className="machine-lights">
                <span className={`status-led ${isCopying ? 'led-active' : 'led-ready'}`} />
                <span className="led-text">{isCopying ? 'SCANNING...' : hasCopied ? 'DUPLICATED' : 'READY'}</span>
              </div>
            </div>

            {isCopying && <div className="machine-scanner-beam" />}

            {/* Trays & Folders */}
            <div className="trays-container">
              {/* Original Tray */}
              <div className="tray-box original-tray">
                <div className="tray-tag">
                  <strong>original</strong> (id: 0x1000)
                </div>
                <div className="tray-slots">
                  <div className="slot-reference">
                    <span className="slot-index">[0] points to ➔</span>
                  </div>
                  <div className="slot-reference">
                    <span className="slot-index">[1] points to ➔</span>
                  </div>
                </div>
              </div>

              {/* Shared Inner Objects in Memory (The Core Reveal!) */}
              <div className="shared-objects-column">
                <span className="column-label">SHARED INNER LIST OBJECTS IN MEMORY</span>
                
                {/* Inner Object 0 */}
                <div className={`inner-object-card ${innerList0.includes(99) ? 'card-mutated' : ''}`}>
                  <div className="inner-card-header">
                    <span>Object #3001</span>
                    {innerList0.includes(99) && <span className="badge-mutated">MUTATED IN PLACE</span>}
                  </div>
                  <div className="inner-items-row">
                    {innerList0.map((v, i) => (
                      <span key={i} className={`inner-item ${v === 99 ? 'item-99' : ''}`}>
                        {v}
                      </span>
                    ))}
                  </div>
                  <span className="inner-card-caption">Shared by original[0] and copied[0]</span>
                </div>

                {/* Inner Object 1 */}
                <div className="inner-object-card">
                  <div className="inner-card-header">
                    <span>Object #3002</span>
                  </div>
                  <div className="inner-items-row">
                    {innerList1.map((v, i) => (
                      <span key={i} className="inner-item">{v}</span>
                    ))}
                  </div>
                  <span className="inner-card-caption">Shared by original[1] and copied[1]</span>
                </div>
              </div>

              {/* Copied Tray (Appears after photocopy) */}
              {hasCopied ? (
                <div className="tray-box copied-tray tray-animate-in">
                  <div className="tray-tag">
                    <strong>copied</strong> (id: 0x2000 - NEW OUTER TRAY)
                  </div>
                  <div className="tray-slots">
                    <div className="slot-reference">
                      <span className="slot-index">[0] points to ➔</span>
                    </div>
                    <div className="slot-reference">
                      <span className="slot-index">[1] points to ➔</span>
                    </div>
                    {copiedOuterItems.length > 2 && (
                      <div className="slot-reference slot-extra">
                        <span className="slot-index">[2] = 5 (copied only!)</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="tray-placeholder">
                  <span>Press the photocopy button to generate <code>copied</code> tray</span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Controls Panel */}
        <div className="lab-controls-panel">
          <div className="step-card step-1">
            <span className="step-number">STEP 1</span>
            <h4>Trigger the Photocopier</h4>
            <p>
              Run <code>copied = original.copy()</code>. Watch what gets created and what stays connected.
            </p>
            <button
              className="button button-primary control-btn"
              disabled={hasCopied || isCopying}
              onClick={handleCopy}
            >
              {isCopying ? 'Scanning Original...' : hasCopied ? '✓ Photocopied' : 'Press .copy() Button →'}
            </button>
          </div>

          <div className={`step-card step-2 ${!hasCopied ? 'step-locked' : ''}`}>
            <span className="step-number">STEP 2</span>
            <h4>Mutate the Inner Shared List</h4>
            <p>
              Run <code>copied[0].append(99)</code>. We only alter <code>copied[0]</code>. Observe what happens to <code>original[0]</code>!
            </p>
            <button
              className="button button-secondary control-btn"
              disabled={!hasCopied || innerList0.includes(99)}
              onClick={handleMutateInner}
            >
              {innerList0.includes(99) ? '✓ Appended 99 to Inner List' : 'Run copied[0].append(99) →'}
            </button>
          </div>

          {innerList0.includes(99) && (
            <div className="step-card step-3 observation-step">
              <span className="step-number">STEP 3 · THE DISCOVERY</span>
              <h4>Why did <code>original[0]</code> also change?</h4>
              <p>
                Take a look at the wires leading to Object #3001. Both trays point to that exact same object!
              </p>
              <div className="lab-prediction-options">
                <button
                  className={`option-btn ${selectedObservation === 'shared' ? 'selected' : ''}`}
                  onClick={() => setSelectedObservation('shared')}
                >
                  Because .copy() only copies the outer tray; inner lists are shared!
                </button>
              </div>

              {selectedObservation === 'shared' && (
                <div className="lab-feedback feedback-correct">
                  <strong>✦ Mystery Solved! (Shallow Copy)</strong>
                  <p>
                    A shallow copy duplicates the outer container (giving <code>copied</code> its own unique id <code>0x2000</code>), but the references inside it still point to the <em>same nested objects</em> in memory!
                  </p>
                  <button
                    className="button button-outline"
                    onClick={handleAddOuter}
                    disabled={copiedOuterItems.length > 2}
                  >
                    {copiedOuterItems.length > 2 ? '✓ Item 5 added to copied only' : 'Test Outer List: copied.append(5)'}
                  </button>
                  {copiedOuterItems.length > 2 && (
                    <p style={{ marginTop: '8px', fontSize: '0.88rem', color: '#166534' }}>
                      Notice how adding an item directly to the outer tray only affects <code>copied</code>, not <code>original</code>!
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="lab-footer">
        <button className="button button-secondary" onClick={handleReset}>
          ↺ Reset Photocopier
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
