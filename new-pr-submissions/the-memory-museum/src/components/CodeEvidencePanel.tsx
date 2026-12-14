import React, { useState } from 'react';
import type { PythonEvidence } from '../types';

interface Props {
  evidence: PythonEvidence;
  onContinue?: () => void;
}

export const CodeEvidencePanel: React.FC<Props> = ({
  evidence,
  onContinue,
}) => {
  const codeLines = evidence.code.split('\n');
  const [activeStep, setActiveStep] = useState<number>(0);
  const [outputRevealed, setOutputRevealed] = useState<boolean>(false);

  const handleStep = () => {
    if (activeStep < codeLines.length) {
      const next = activeStep + 1;
      setActiveStep(next);
      if (next === codeLines.length) {
        setOutputRevealed(true);
      }
    }
  };

  const handleRunAll = () => {
    setActiveStep(codeLines.length);
    setOutputRevealed(true);
  };

  const handleReset = () => {
    setActiveStep(0);
    setOutputRevealed(false);
  };

  return (
    <div className="code-evidence-panel" role="region" aria-label={evidence.title}>
      <header className="evidence-header">
        <span className="evidence-badge">✦ PYTHON MEMORY SCANNER ✦</span>
        <h3>{evidence.title}</h3>
      </header>

      <div className="evidence-body">
        {/* Code Stepper Arena */}
        <div className="code-stepper-box">
          <div className="stepper-controls">
            <span className="stepper-label">PYTHON EXECUTION</span>
            <div className="stepper-btn-group">
              <button
                type="button"
                className="stepper-action-btn"
                onClick={handleStep}
                disabled={activeStep >= codeLines.length}
              >
                ▶ Step Line ({activeStep}/{codeLines.length})
              </button>
              <button
                type="button"
                className="stepper-action-btn"
                onClick={handleRunAll}
                disabled={activeStep >= codeLines.length}
              >
                ⏩ Run All
              </button>
              <button
                type="button"
                className="stepper-action-btn reset-btn"
                onClick={handleReset}
                disabled={activeStep === 0}
              >
                ↺ Reset
              </button>
            </div>
          </div>

          <pre className="code-display">
            <code>
              {codeLines.map((line, idx) => {
                const lineNum = idx + 1;
                const isCurrent = activeStep === lineNum;
                const isPassed = activeStep >= lineNum;
                return (
                  <div
                    key={idx}
                    className={`code-line-row ${isCurrent ? 'current-line' : ''} ${isPassed ? 'passed-line' : ''}`}
                  >
                    <span className="line-num">{lineNum}</span>
                    <span className="line-text">{line || ' '}</span>
                  </div>
                );
              })}
            </code>
          </pre>
        </div>

        {/* Output Block */}
        <div className="output-box">
          <span className="output-label">VERIFIED OUTPUT</span>
          {outputRevealed ? (
            <pre className="output-revealed">
              <code>{evidence.verifiedOutput}</code>
            </pre>
          ) : (
            <div className="output-pending">
              <span>Step through code lines or click 'Run All' to reveal verified memory output</span>
            </div>
          )}
        </div>

        {/* Live Memory Map Card if available */}
        {evidence.memoryMap && outputRevealed && (
          <div className="memory-map-card">
            <span className="map-badge">INSIDE PYTHON MEMORY</span>
            <div className="memory-nodes-row">
              <div className="memory-node tag-node">
                <span className="node-kind">VARIABLE NAME TAG</span>
                <strong className="node-val">{evidence.memoryMap.variableName}</strong>
                {evidence.memoryMap.aliases && (
                  <div className="aliases-list">
                    <span>Also tagged by: </span>
                    {evidence.memoryMap.aliases.map((al) => (
                      <strong key={al} className="alias-tag">{al}</strong>
                    ))}
                  </div>
                )}
              </div>

              <div className="memory-pointer-arrow">➔ points to ➔</div>

              <div className="memory-node object-node">
                <span className="node-kind">{evidence.memoryMap.objectType}</span>
                <strong className="node-val">{evidence.memoryMap.value}</strong>
              </div>
            </div>

            {evidence.memoryMap.note && (
              <p className="memory-note">{evidence.memoryMap.note}</p>
            )}
          </div>
        )}
      </div>

      {onContinue && (
        <footer className="evidence-footer">
          <button type="button" className="story-cta-button" onClick={onContinue}>
            Continue Investigation →
          </button>
        </footer>
      )}
    </div>
  );
};
