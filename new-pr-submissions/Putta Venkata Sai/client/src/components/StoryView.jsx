// StoryView.jsx — Pure story walkthrough exactly following Leo's journey
import { useState } from 'react';
import CodeBlock from './CodeBlock.jsx';

const TOTAL_SLIDES = 7;

export default function StoryView({ onNavigateTab }) {
  const [slide, setSlide] = useState(1);

  // Slide 2: Monday test state
  const [mondayTested, setMondayTested] = useState(false);

  // Slide 4: Wednesday pack state
  const [wednesdayPacked, setWednesdayPacked] = useState(false);

  // Slide 5: Memory Inspector state
  const [inspectedDay, setInspectedDay] = useState('wednesday');

  // Slide 6: Try It Out state
  const [codeRun, setCodeRun] = useState(false);

  function nextSlide() {
    if (slide < TOTAL_SLIDES) setSlide(s => s + 1);
  }

  function prevSlide() {
    if (slide > 1) setSlide(s => s - 1);
  }

  function runFixedCode() {
    setCodeRun(true);
  }

  return (
    <div className="visual-story-wrapper">
      {/* ── Slide Card Frame ── */}
      <div className="slide-card-container">
          {/* ── SLIDE 1: The Morning Rush ── */}
          {slide === 1 && (
            <div className="story-slide slide-1 animate-fade">
              <div className="slide-header header-blue">
                <div className="slide-header-left">
                  <div className="header-icon-pill icon-blue">
                    🏃
                  </div>
                  <div>
                    <h2 className="slide-title">The Morning Rush</h2>
                    <p className="slide-subtitle">Leo was always in a hurry...</p>
                  </div>
                </div>
                <div className="slide-pagination">
                  <span className="pagination-text">1 / {TOTAL_SLIDES}</span>
                  <div className="pagination-dots">
                    {[1, 2, 3, 4, 5, 6, 7].map(i => (
                      <span
                        key={i}
                        className={`dot ${i === 1 ? 'active' : ''}`}
                        onClick={() => setSlide(i)}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Artwork: Leo Rushing */}
              <div className="slide-scene-hero">
                <img
                  src="/leo-rushing.jpg"
                  alt="Leo running in a rush to Python Culinary Academy"
                  className="hero-scene-img"
                />
                <div className="speech-bubble-overlay" style={{ top: '15%', left: '22%' }}>
                  <span className="bubble-text">
                    Always rushing every morning! I need a Python program to automate packing my lunch!
                  </span>
                  <div className="bubble-tail" />
                </div>
              </div>

              <div className="slide-bottom-bar bar-yellow">
                <div className="bottom-bar-text">
                  Every morning, Leo rushed to the Python Culinary Academy, grabbed something to eat, and hurried off to class. One Monday, tired of packing his lunch manually, he decided to write a small Python program to help him.
                </div>
                <button
                  className="nav-circle-btn btn-blue"
                  onClick={nextSlide}
                  title="Next: Leo's Invention"
                >
                  ➔
                </button>
              </div>
            </div>
          )}

          {/* ── SLIDE 2: Leo's Invention & Monday's Apple ── */}
          {slide === 2 && (
            <div className="story-slide slide-2 animate-fade">
              <div className="slide-header header-purple">
                <div className="slide-header-left">
                  <div className="header-icon-pill icon-purple">
                    💡
                  </div>
                  <div>
                    <h2 className="slide-title">Leo&apos;s Invention &amp; Monday</h2>
                    <p className="slide-subtitle">Packing lunch automatically with a default argument</p>
                  </div>
                </div>
                <div className="slide-pagination">
                  <span className="pagination-text">2 / {TOTAL_SLIDES}</span>
                  <div className="pagination-dots">
                    {[1, 2, 3, 4, 5, 6, 7].map(i => (
                      <span
                        key={i}
                        className={`dot ${i === 2 ? 'active' : ''}`}
                        onClick={() => setSlide(i)}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="slide-body-grid">
                <div className="slide-left-col">
                  <div className="code-card-clean">
                    <pre className="code-content">
                      <span className="kw">def</span> <span className="fn">pack_lunch</span>(snack, lunchbox=[]):{'\n'}
                      {'    '}lunchbox.append(snack){'\n'}
                      {'    '}<span className="kw">return</span> lunchbox
                    </pre>
                  </div>

                  <div className="story-quote-card">
                    <p className="quote-text">
                      Leo was quite proud of his invention. He imagined that whenever he called the function without providing a lunchbox, <strong>Python would automatically give him a fresh, empty one.</strong>
                    </p>
                  </div>

                  <div className="monday-test-interactive">
                    <div className="run-controls-row">
                      <span className="run-prompt-label">On Monday, he packed an apple:</span>
                      <button
                        className="btn-purple-primary"
                        onClick={() => setMondayTested(true)}
                      >
                        🍎 pack_lunch(&quot;Apple&quot;)
                      </button>
                    </div>

                    {mondayTested && (
                      <div className="interactive-console-output" style={{ marginTop: '0.75rem' }}>
                        <div className="console-line">
                          &gt;&gt;&gt; <span className="builtin">print</span>(pack_lunch(<span className="str">&quot;Apple&quot;</span>)){'\n'}
                          <span className="output-clean">[&apos;Apple&apos;]</span>
                        </div>
                        <div className="console-success-badge" style={{ color: '#a7f3d0' }}>
                          The kitchen returned: <code>[&apos;Apple&apos;]</code>. Leo smiled and headed to class.
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="slide-right-col">
                  <div className="image-frame-3d">
                    <img
                      src="/lunchbox-sticky.jpg"
                      alt="Lunchbox on Monday"
                      className="visual-3d-img"
                    />
                    <div className="image-caption-tag">
                      Monday lunchbox: <code>[&apos;Apple&apos;]</code>
                    </div>
                  </div>
                </div>
              </div>

              <div className="slide-footer-nav">
                <button className="nav-back-btn" onClick={prevSlide}>
                  ← Back
                </button>
                <button className="nav-circle-btn btn-blue" onClick={nextSlide}>
                  ➔
                </button>
              </div>
            </div>
          )}

          {/* ── SLIDE 3: Tuesday: Yesterday's Apple is Still There! ── */}
          {slide === 3 && (
            <div className="story-slide slide-3 animate-fade">
              <div className="slide-header header-blue">
                <div className="slide-header-left">
                  <div className="header-icon-pill icon-blue">
                    📖
                  </div>
                  <div>
                    <h2 className="slide-title">Tuesday: The Unexpected Leftover</h2>
                    <p className="slide-subtitle">print(pack_lunch(&quot;Sandwich&quot;))</p>
                  </div>
                </div>
                <div className="slide-pagination">
                  <span className="pagination-text">3 / {TOTAL_SLIDES}</span>
                  <div className="pagination-dots">
                    {[1, 2, 3, 4, 5, 6, 7].map(i => (
                      <span
                        key={i}
                        className={`dot ${i === 3 ? 'active' : ''}`}
                        onClick={() => setSlide(i)}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Artwork: Leo looking in confusion */}
              <div className="slide-scene-hero">
                <img
                  src="/leo-kitchen.jpg"
                  alt="Leo puzzled at the Python Culinary Academy kitchen"
                  className="hero-scene-img"
                />
                <div className="speech-bubble-overlay">
                  <span className="bubble-text">
                    I&apos;ll just pack a sandwich today... why is there an apple from yesterday?
                  </span>
                  <div className="bubble-tail" />
                </div>
                <div className="floating-question-mark">?</div>
              </div>

              <div className="slide-bottom-bar bar-yellow">
                <div className="bottom-bar-text">
                  On Tuesday, he packed a sandwich. He didn&apos;t bother bringing a lunchbox because he trusted his program to provide one. But when he opened his lunch, the kitchen returned: <code>[&apos;Apple&apos;, &apos;Sandwich&apos;]</code>. &quot;That&apos;s strange,&quot; Leo thought. He assumed it was a small glitch and continued with his day.
                </div>
                <button
                  className="nav-circle-btn btn-blue"
                  onClick={nextSlide}
                  title="Next: Wednesday Meltdown"
                >
                  ➔
                </button>
              </div>
            </div>
          )}

          {/* ── SLIDE 4: Wednesday: The Pizza Slice Meltdown ── */}
          {slide === 4 && (
            <div className="story-slide slide-4 animate-fade">
              <div className="slide-header header-purple">
                <div className="slide-header-left">
                  <div className="header-icon-pill icon-purple">
                    🍕
                  </div>
                  <div>
                    <h2 className="slide-title">Wednesday: The Meltdown</h2>
                    <p className="slide-subtitle">print(pack_lunch(&quot;Pizza&quot;))</p>
                  </div>
                </div>
                <div className="slide-pagination">
                  <span className="pagination-text">4 / {TOTAL_SLIDES}</span>
                  <div className="pagination-dots">
                    {[1, 2, 3, 4, 5, 6, 7].map(i => (
                      <span
                        key={i}
                        className={`dot ${i === 4 ? 'active' : ''}`}
                        onClick={() => setSlide(i)}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="slide-body-grid">
                <div className="slide-left-col">
                  <div className="code-card-clean">
                    <pre className="code-content">
                      <span className="cmt"># Wednesday morning</span>{'\n'}
                      <span className="builtin">print</span>(pack_lunch(<span className="str">&quot;Pizza&quot;</span>))
                    </pre>
                  </div>

                  <div className="wednesday-pack-interactive">
                    {!wednesdayPacked ? (
                      <button
                        className="btn-purple-primary"
                        onClick={() => setWednesdayPacked(true)}
                        style={{ width: '100%', padding: '0.8rem', fontSize: '0.95rem' }}
                      >
                        🍕 Pack Wednesday&apos;s Pizza Slice
                      </button>
                    ) : (
                      <div className="interactive-console-output">
                        <div className="console-line">
                          The kitchen returned:{'\n'}
                          <span className="output-clean" style={{ fontSize: '1.05rem', color: '#f87171' }}>
                            [&apos;Apple&apos;, &apos;Sandwich&apos;, &apos;Pizza&apos;]
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="furious-speech-card">
                    <div className="furious-header">
                      <span className="furious-icon">😡</span>
                      <strong>Leo was furious:</strong>
                    </div>
                    <p className="furious-quote">
                      &quot;Why does this lunchbox remember everything I packed? I want a fresh lunch every morning!&quot;
                    </p>
                    <p className="furious-next">
                      He took his laptop to the academy&apos;s head chef, <strong>Guido</strong>.
                    </p>
                  </div>
                </div>

                <div className="slide-right-col">
                  <div className="image-frame-3d">
                    <img
                      src="/lunchbox-three-meals.jpg"
                      alt="Lunchbox with Apple, Sandwich, and Pizza"
                      className="visual-3d-img"
                    />
                    <div className="image-caption-tag" style={{ color: '#dc2626', fontWeight: 'bold' }}>
                      All three meals stuck in the same lunchbox!
                    </div>
                  </div>
                </div>
              </div>

              <div className="slide-footer-nav">
                <button className="nav-back-btn" onClick={prevSlide}>
                  ← Back
                </button>
                <button
                  className="nav-circle-btn btn-blue"
                  onClick={nextSlide}
                  title="Next: Chef Guido's Explanation"
                >
                  ➔
                </button>
              </div>
            </div>
          )}

          {/* ── SLIDE 5: Memory Inspector — Guido Explains ── */}
          {slide === 5 && (
            <div className="story-slide slide-5 animate-fade">
              <div className="slide-header header-amber">
                <div className="slide-header-left">
                  <div className="header-icon-pill icon-amber">
                    👨‍🍳
                  </div>
                  <div>
                    <h2 className="slide-title">Guido Explains the Mystery</h2>
                    <p className="slide-subtitle">Why the lunchbox kept every meal in memory</p>
                  </div>
                </div>
                <div className="slide-pagination">
                  <span className="pagination-text">5 / {TOTAL_SLIDES}</span>
                  <div className="pagination-dots">
                    {[1, 2, 3, 4, 5, 6, 7].map(i => (
                      <span
                        key={i}
                        className={`dot ${i === 5 ? 'active' : ''}`}
                        onClick={() => setSlide(i)}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Guido Quote Banner */}
              <div className="chef-speech-banner">
                <div className="speaker-header">
                  <span className="speaker-avatar">👨‍🍳</span>
                  <strong>Guido looked at the code and laughed:</strong>
                </div>
                <p className="dialogue-quote">
                  &quot;Leo, your kitchen isn&apos;t giving you a new lunchbox every morning. It&apos;s giving you the <em>same lunchbox every time</em>.&quot;
                </p>
              </div>

              {/* Memory Diagram */}
              <div className="memory-inspector-layout" style={{ paddingTop: '1rem' }}>
                <div className="memory-calls-column">
                  <div
                    className={`call-step-card ${inspectedDay === 'monday' ? 'active-call' : ''}`}
                    onClick={() => setInspectedDay('monday')}
                  >
                    <div className="call-step-title">Monday Call</div>
                    <code className="call-step-code">pack_lunch(&quot;Apple&quot;)</code>
                    <span className="call-step-arrow">➔</span>
                  </div>

                  <div
                    className={`call-step-card ${inspectedDay === 'tuesday' ? 'active-call' : ''}`}
                    onClick={() => setInspectedDay('tuesday')}
                  >
                    <div className="call-step-title">Tuesday Call</div>
                    <code className="call-step-code">pack_lunch(&quot;Sandwich&quot;)</code>
                    <span className="call-step-arrow">➔</span>
                  </div>

                  <div
                    className={`call-step-card ${inspectedDay === 'wednesday' ? 'active-call' : ''}`}
                    onClick={() => setInspectedDay('wednesday')}
                  >
                    <div className="call-step-title">Wednesday Call</div>
                    <code className="call-step-code">pack_lunch(&quot;Pizza&quot;)</code>
                    <span className="call-step-arrow">➔</span>
                  </div>
                </div>

                <div className="memory-target-column">
                  <div className="same-list-card">
                    <div className="same-list-banner">One Shared List Object</div>
                    <div className="same-list-visual">
                      <img
                        src="/lunchbox-three-meals.jpg"
                        alt="Lunchbox containing Apple, Sandwich, and Pizza"
                        className="same-list-img"
                      />
                    </div>
                    <div className="memory-id-pill">
                      <span>Memory Address: </span>
                      <code>0x10AA</code>
                    </div>
                  </div>
                </div>

                <div className="memory-sticky-column">
                  <div className="yellow-sticky-note">
                    <p className="sticky-text">
                      Python creates the default list <code>[]</code> <strong>just once</strong> when reading the <code>def</code> statement. That list stays attached to the function!
                    </p>
                    <div className="sticky-pin">📌</div>
                  </div>
                </div>
              </div>

              <div className="slide-bottom-bar bar-yellow">
                <div className="bottom-bar-text">
                  Monday&apos;s apple was added to it. Tuesday&apos;s sandwich was added to it. Wednesday&apos;s pizza was added to it. Nothing was ever removed. Leo finally understood: His function was repeatedly modifying one shared lunchbox!
                </div>
                <button className="nav-circle-btn btn-blue" onClick={nextSlide}>
                  ➔
                </button>
              </div>
            </div>
          )}

          {/* ── SLIDE 6: Guido's Recipe Fix ── */}
          {slide === 6 && (
            <div className="story-slide slide-6 animate-fade">
              <div className="slide-header header-green">
                <div className="slide-header-left">
                  <div className="header-icon-pill icon-green">
                    ✓
                  </div>
                  <div>
                    <h2 className="slide-title">Guido Shows How to Fix It</h2>
                    <p className="slide-subtitle">def pack_lunch(snack, lunchbox=None):</p>
                  </div>
                </div>
                <div className="slide-pagination">
                  <span className="pagination-text">6 / {TOTAL_SLIDES}</span>
                  <div className="pagination-dots">
                    {[1, 2, 3, 4, 5, 6, 7].map(i => (
                      <span
                        key={i}
                        className={`dot ${i === 6 ? 'active' : ''}`}
                        onClick={() => setSlide(i)}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="slide-body-grid">
                <div className="slide-left-col">
                  <div className="code-card-clean">
                    <pre className="code-content">
                      <span className="kw">def</span> <span className="fn">pack_lunch</span>(snack, lunchbox=<span className="builtin">None</span>):{'\n'}
                      {'    '}<span className="kw">if</span> lunchbox <span className="kw">is</span> <span className="builtin">None</span>:{'\n'}
                      {'        '}lunchbox = []  <span className="cmt"># fresh list created on EVERY call!</span>{'\n'}
                      {'    '}lunchbox.append(snack){'\n'}
                      {'    '}<span className="kw">return</span> lunchbox
                    </pre>
                  </div>

                  <div className="story-quote-card" style={{ borderColor: '#86efac', background: '#f0fdf4' }}>
                    <p className="quote-text" style={{ color: '#166534' }}>
                      &quot;Now,&quot; Guido said, &quot;when you don&apos;t provide a lunchbox, Python creates a new list inside the function every time you call it.&quot;
                    </p>
                  </div>

                  <div className="run-code-action-box">
                    <div className="run-controls-row">
                      <span className="run-prompt-label">Leo tried again:</span>
                      <button
                        className="btn-green-run"
                        onClick={runFixedCode}
                      >
                        ▶ Run the 3 Calls
                      </button>
                    </div>

                    {codeRun && (
                      <div className="interactive-console-output">
                        <div className="console-line">&gt;&gt;&gt; print(pack_lunch(&quot;Apple&quot;))    ➔ <span className="output-clean">[&apos;Apple&apos;]</span></div>
                        <div className="console-line">&gt;&gt;&gt; print(pack_lunch(&quot;Sandwich&quot;)) ➔ <span className="output-clean">[&apos;Sandwich&apos;]</span></div>
                        <div className="console-line">&gt;&gt;&gt; print(pack_lunch(&quot;Pizza&quot;))    ➔ <span className="output-clean">[&apos;Pizza&apos;]</span></div>
                        <div className="console-success-badge">
                          Three mornings. Three fresh lunchboxes. Leo finally enjoyed his lunch without yesterday&apos;s leftovers!
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="slide-right-col">
                  <div className="image-frame-3d">
                    <img
                      src="/lunchbox-fresh.jpg"
                      alt="Fresh lunchbox with sparkle rays"
                      className="visual-3d-img"
                    />
                  </div>
                </div>
              </div>

              <div className="slide-footer-nav">
                <button className="nav-back-btn" onClick={prevSlide}>
                  ← Back
                </button>
                <button className="nav-circle-btn btn-blue" onClick={nextSlide}>
                  ➔
                </button>
              </div>
            </div>
          )}

          {/* ── SLIDE 7: How This Relates to Python & Moral ── */}
          {slide === 7 && (
            <div className="story-slide slide-7 animate-fade">
              <div className="slide-header header-orange">
                <div className="slide-header-left">
                  <div className="header-icon-pill icon-orange">
                    🌟
                  </div>
                  <div>
                    <h2 className="slide-title">How Does This Story Relate to Python?</h2>
                    <p className="slide-subtitle">The lunchbox is actually a Python list.</p>
                  </div>
                </div>
                <div className="slide-pagination">
                  <span className="pagination-text">7 / {TOTAL_SLIDES}</span>
                  <div className="pagination-dots">
                    {[1, 2, 3, 4, 5, 6, 7].map(i => (
                      <span
                        key={i}
                        className={`dot ${i === 7 ? 'active' : ''}`}
                        onClick={() => setSlide(i)}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Moral Banner */}
              <div className="moral-banner-card">
                <span className="moral-quote-icon">🍱</span>
                <p className="moral-quote-text">
                  <strong>The Moral of the Story:</strong> A mutable default argument is like leaving one lunchbox permanently on the kitchen counter. Every time someone asks for a lunchbox without bringing their own, Python hands them the same one. And if that lunchbox is a list, whatever you put inside stays there for the next person.
                </p>
              </div>

              {/* Story Concept Table */}
              <div className="summary-table-container">
                <table className="concept-table">
                  <thead>
                    <tr>
                      <th>Story element</th>
                      <th>Python concept</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>The lunchbox</td>
                      <td><code>List object []</code></td>
                    </tr>
                    <tr>
                      <td>The kitchen&apos;s default lunchbox</td>
                      <td><code>Default argument lunchbox=[]</code></td>
                    </tr>
                    <tr>
                      <td>Packing food</td>
                      <td><code>lunchbox.append(snack)</code></td>
                    </tr>
                    <tr>
                      <td>Monday, Tuesday, Wednesday</td>
                      <td>Multiple function calls</td>
                    </tr>
                    <tr>
                      <td>The lunchbox remembering previous meals</td>
                      <td>The same mutable list retaining modifications</td>
                    </tr>
                    <tr>
                      <td>Python reusing the lunchbox</td>
                      <td>Reusing the same default argument object</td>
                    </tr>
                    <tr>
                      <td>Giving the kitchen a fresh lunchbox</td>
                      <td>Creating a new list inside the function (<code>lunchbox=None</code>)</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Action Buttons */}
              <div className="slide-completion-actions">
                <button
                  className="btn btn-secondary"
                  onClick={() => setSlide(1)}
                >
                  🔄 Replay Story from Beginning
                </button>
                {onNavigateTab && (
                  <button
                    className="btn btn-primary"
                    style={{ background: 'var(--green-ok)' }}
                    onClick={() => onNavigateTab('quiz')}
                  >
                    📝 Take the Concept Quiz
                  </button>
                )}
              </div>

              <div className="slide-footer-nav">
                <button className="nav-back-btn" onClick={prevSlide}>
                  ← Back
                </button>
                <button
                  className="nav-circle-btn btn-blue"
                  onClick={() => setSlide(1)}
                  title="Replay Story"
                >
                  ↺
                </button>
              </div>
            </div>
          )}
        </div>
    </div>
  );
}
