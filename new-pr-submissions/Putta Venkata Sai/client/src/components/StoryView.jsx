// StoryView.jsx — Two-phase story walkthrough: pure story first (Slides 1-5), then Python code (Slides 6-8)
import { useState } from 'react';

const TOTAL_SLIDES = 8;

const DAY_INSPECTION = {
  monday: {
    label: 'After Monday Call',
    items: ["'Apple'"],
    note: 'Created once at def time, then appended "Apple".',
  },
  tuesday: {
    label: 'After Tuesday Call',
    items: ["'Apple'", "'Sandwich'"],
    note: 'Same list at 0x10AA! Appended "Sandwich" onto Monday\'s leftover.',
  },
  wednesday: {
    label: 'After Wednesday Call',
    items: ["'Apple'", "'Sandwich'", "'Pizza'"],
    note: 'Still the same list at 0x10AA! All 3 snacks stuck together.',
  },
};

function SlideHeader({ colorClass, icon, title, subtitle, slide, onSelectSlide }) {
  return (
    <div className={`slide-header ${colorClass}`}>
      <div className="slide-header-left">
        <div className={`header-icon-pill ${colorClass.replace('header-', 'icon-')}`}>
          {icon}
        </div>
        <div>
          <h2 className="slide-title">{title}</h2>
          <p className="slide-subtitle">{subtitle}</p>
        </div>
      </div>
      <div className="slide-pagination">
        <span className="pagination-text">{slide} / {TOTAL_SLIDES}</span>
        <div className="pagination-dots">
          {Array.from({ length: TOTAL_SLIDES }, (_, idx) => idx + 1).map(i => (
            <span
              key={i}
              className={`dot ${i === slide ? 'active' : ''}`}
              onClick={() => onSelectSlide(i)}
              title={`Go to slide ${i}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function StoryView({ onNavigateTab }) {
  const [slide, setSlide] = useState(1);
  const [mondayTested, setMondayTested] = useState(false);
  const [wednesdayPacked, setWednesdayPacked] = useState(false);
  const [inspectedDay, setInspectedDay] = useState('wednesday');
  const [codeRun, setCodeRun] = useState(false);

  const inspected = DAY_INSPECTION[inspectedDay];

  function nextSlide() {
    if (slide < TOTAL_SLIDES) setSlide(s => s + 1);
  }

  function prevSlide() {
    if (slide > 1) setSlide(s => s - 1);
  }

  return (
    <div className="visual-story-wrapper">
      <div className="slide-card-container">
        {/* ── SLIDE 1: The Morning Rush (Pure Story) ── */}
        {slide === 1 && (
          <div className="story-slide slide-1 animate-fade">
            <SlideHeader
              colorClass="header-blue"
              icon="🏃"
              title="The Morning Rush"
              subtitle="Leo was always in a hurry..."
              slide={1}
              onSelectSlide={setSlide}
            />
            <div className="slide-scene-hero">
              <img
                src="/leo-rushing.jpg"
                alt="Leo running in a rush to the Culinary Academy"
                className="hero-scene-img"
              />
              <div className="speech-bubble-overlay" style={{ top: '15%', left: '22%' }}>
                <span className="bubble-text">
                  Always rushing every morning! Good thing the academy kitchen can pack my lunch for me!
                </span>
                <div className="bubble-tail" />
              </div>
            </div>

            <div className="slide-bottom-bar bar-yellow">
              <div className="bottom-bar-text">
                Every morning, Leo rushed to the Culinary Academy, grabbed something to eat, and hurried off to class. One Monday, tired of packing a container from home, he decided to let the academy&apos;s automated kitchen counter pack his lunch instead.
              </div>
              <button
                className="nav-circle-btn btn-blue"
                onClick={nextSlide}
                title="Next: Monday Morning"
              >
                ➔
              </button>
            </div>
          </div>
        )}

        {/* ── SLIDE 2: Monday — A Fresh Start (Pure Story, No Code) ── */}
        {slide === 2 && (
          <div className="story-slide slide-2 animate-fade">
            <SlideHeader
              colorClass="header-purple"
              icon="🍎"
              title="Monday: A Fresh Start"
              subtitle="Leo's first morning using the kitchen counter"
              slide={2}
              onSelectSlide={setSlide}
            />

            <div className="slide-body-grid">
              <div className="slide-left-col">
                <div className="story-quote-card">
                  <p className="quote-text">
                    Leo assumed that whenever he showed up without bringing his own container,{' '}
                    <strong>the kitchen would automatically hand him a brand-new, empty lunchbox.</strong>
                  </p>
                </div>

                <div className="monday-test-interactive">
                  <div className="run-controls-row">
                    <span className="run-prompt-label">On Monday, he asked the kitchen for an apple:</span>
                    <button
                      className="btn-purple-primary"
                      onClick={() => setMondayTested(true)}
                    >
                      🍎 Pack Monday&apos;s Apple
                    </button>
                  </div>

                  {mondayTested && (
                    <div className="story-outcome-card" style={{ marginTop: '0.75rem' }}>
                      <div className="story-outcome-items">
                        <span className="story-food-pill">🍎 Apple</span>
                      </div>
                      <p className="story-outcome-text">
                        The kitchen counter slid over a neat lunchbox holding just one fresh apple. Leo smiled and headed happily to class!
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="slide-right-col">
                <div className="image-frame-3d">
                  <img
                    src="/lunchbox-sticky.jpg"
                    alt="Lunchbox on Monday with a fresh apple"
                    className="visual-3d-img"
                  />
                  <div className="image-caption-tag">
                    Monday&apos;s lunchbox: <strong>🍎 Apple</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="slide-footer-nav">
              <button className="nav-back-btn" onClick={prevSlide}>
                ← Back
              </button>
              <button className="nav-circle-btn btn-blue" onClick={nextSlide} title="Next: Tuesday">
                ➔
              </button>
            </div>
          </div>
        )}

        {/* ── SLIDE 3: Tuesday — The Unexpected Leftover (Pure Story, No Code) ── */}
        {slide === 3 && (
          <div className="story-slide slide-3 animate-fade">
            <SlideHeader
              colorClass="header-blue"
              icon="📖"
              title="Tuesday: The Unexpected Leftover"
              subtitle="Wait... wasn't that from yesterday?"
              slide={3}
              onSelectSlide={setSlide}
            />
            <div className="slide-scene-hero">
              <img
                src="/leo-kitchen.jpg"
                alt="Leo puzzled at the Culinary Academy kitchen"
                className="hero-scene-img"
              />
              <div className="speech-bubble-overlay">
                <span className="bubble-text">
                  I only asked for a sandwich today... why is yesterday&apos;s apple still in here?
                </span>
                <div className="bubble-tail" />
              </div>
              <div className="floating-question-mark">?</div>
            </div>

            <div className="slide-bottom-bar bar-yellow">
              <button className="nav-back-btn" onClick={prevSlide} style={{ marginRight: '1rem' }}>
                ← Back
              </button>
              <div className="bottom-bar-text">
                On Tuesday, Leo arrived empty-handed again, trusting the kitchen to give him a clean lunchbox, and asked for a sandwich. When he popped open the lid, inside sat yesterday&apos;s <strong>Apple</strong> right next to today&apos;s <strong>Sandwich</strong>! &quot;That&apos;s strange,&quot; Leo thought, assuming it was just a small kitchen mix-up.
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

        {/* ── SLIDE 4: Wednesday — The Meltdown (Pure Story, No Code) ── */}
        {slide === 4 && (
          <div className="story-slide slide-4 animate-fade">
            <SlideHeader
              colorClass="header-purple"
              icon="🍕"
              title="Wednesday: The Meltdown"
              subtitle="Three days of meals crammed into one box!"
              slide={4}
              onSelectSlide={setSlide}
            />

            <div className="slide-body-grid">
              <div className="slide-left-col">
                <div className="story-quote-card">
                  <p className="quote-text">
                    Wednesday morning arrived. Still hoping for a clean container, Leo stepped up to the kitchen counter and ordered a slice of pizza.
                  </p>
                </div>

                <div className="wednesday-pack-interactive">
                  {!wednesdayPacked ? (
                    <button
                      className="btn-purple-primary"
                      onClick={() => setWednesdayPacked(true)}
                      style={{ width: '100%', padding: '0.8rem', fontSize: '0.95rem' }}
                    >
                      🍕 Ask Kitchen for Wednesday&apos;s Pizza
                    </button>
                  ) : (
                    <div className="story-outcome-card story-outcome-alert">
                      <p className="story-outcome-text" style={{ marginBottom: '0.5rem' }}>
                        <strong>When Leo opened the lid, his jaw dropped:</strong>
                      </p>
                      <div className="story-outcome-items">
                        <span className="story-food-pill danger">🍎 Apple</span>
                        <span className="story-food-pill danger">🥪 Sandwich</span>
                        <span className="story-food-pill danger">🍕 Pizza</span>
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
                    Determined to get answers, he marched straight to the academy&apos;s head chef, <strong>Guido</strong>.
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
                title="Next: Chef Guido's Secret"
              >
                ➔
              </button>
            </div>
          </div>
        )}

        {/* ── SLIDE 5: Guido Reveals the Kitchen Secret (Pure Story, Still No Code) ── */}
        {slide === 5 && (
          <div className="story-slide slide-5 animate-fade">
            <SlideHeader
              colorClass="header-amber"
              icon="👨‍🍳"
              title="Guido Explains the Kitchen Mystery"
              subtitle="Why the lunchbox kept every meal inside"
              slide={5}
              onSelectSlide={setSlide}
            />

            <div className="chef-speech-banner">
              <div className="speaker-header">
                <span className="speaker-avatar">👨‍🍳</span>
                <strong>Head Chef Guido smiled and pointed to the counter:</strong>
              </div>
              <p className="dialogue-quote">
                &quot;Leo, the kitchen isn&apos;t giving you a new lunchbox every morning. When the kitchen opened, one spare lunchbox was left sitting on the counter — and every time you arrive empty-handed, it drops your food into that <em>exact same box</em>!&quot;
              </p>
            </div>

            <div className="slide-body-grid">
              <div className="slide-left-col">
                <div className="story-timeline-list">
                  <div className="story-timeline-item">
                    <span className="timeline-day">Monday</span>
                    <span className="timeline-desc">🍎 Apple dropped into the shared counter box</span>
                  </div>
                  <div className="story-timeline-item">
                    <span className="timeline-day">Tuesday</span>
                    <span className="timeline-desc">🥪 Sandwich dropped into that same box</span>
                  </div>
                  <div className="story-timeline-item">
                    <span className="timeline-day">Wednesday</span>
                    <span className="timeline-desc">🍕 Pizza dropped right on top of both!</span>
                  </div>
                </div>

                <div className="yellow-sticky-note" style={{ maxWidth: '100%', transform: 'none' }}>
                  <p className="sticky-text">
                    Nobody ever cleared out or replaced that counter lunchbox! So everything Leo packed stayed inside for the next morning.
                  </p>
                  <div className="sticky-pin">📌</div>
                </div>
              </div>

              <div className="slide-right-col">
                <div className="image-frame-3d">
                  <img
                    src="/guido-explaining.jpg"
                    alt="Head Chef Guido explaining the shared lunchbox to Leo"
                    className="visual-3d-img"
                  />
                  <div className="image-caption-tag">
                    Guido reveals the secret of the single shared lunchbox
                  </div>
                </div>
              </div>
            </div>

            <div className="slide-bottom-bar bar-yellow">
              <button className="nav-back-btn" onClick={prevSlide} style={{ marginRight: '1rem' }}>
                ← Back
              </button>
              <div className="bottom-bar-text">
                Leo finally understood the kitchen mystery! Now, let&apos;s lift the curtain and see the <strong>Python code</strong> that behaves the exact same way.
              </div>
              <button
                className="nav-circle-btn btn-blue"
                onClick={nextSlide}
                title="Next: Enter the Python Code"
              >
                ➔
              </button>
            </div>
          </div>
        )}

        {/* ── SLIDE 6: Phase 2 — Bring in the Buggy Code & Memory Inspector ── */}
        {slide === 6 && (
          <div className="story-slide slide-6 animate-fade">
            <SlideHeader
              colorClass="header-purple"
              icon="💻"
              title="Enter the Code: The Kitchen in Python"
              subtitle="Now let's see how Leo's story looks in real Python code"
              slide={6}
              onSelectSlide={setSlide}
            />

            <div className="code-reveal-intro">
              <span className="phase-badge-inline">💻 Phase 2: Code Reveal</span>
              <span>
                Just like the kitchen counter had one spare lunchbox, look at what happens when a Python function uses an empty list <code>[]</code> as a default argument:
              </span>
            </div>

            <div className="code-reveal-top-box">
              <div className="code-card-clean">
                <pre className="code-content">
                  <span className="kw">def</span> <span className="fn">pack_lunch</span>(snack, lunchbox=[]):{'\n'}
                  {'    '}lunchbox.append(snack){'\n'}
                  {'    '}<span className="kw">return</span> lunchbox
                </pre>
              </div>
            </div>

            <div className="memory-inspector-layout" style={{ paddingTop: '1rem' }}>
              <div className="memory-calls-column">
                <div
                  className={`call-step-card ${inspectedDay === 'monday' ? 'active-call' : ''}`}
                  onClick={() => setInspectedDay('monday')}
                >
                  <div className="call-step-title">Monday Call (Click to inspect)</div>
                  <code className="call-step-code">pack_lunch(&quot;Apple&quot;)</code>
                  <span className="call-step-arrow">➔</span>
                </div>

                <div
                  className={`call-step-card ${inspectedDay === 'tuesday' ? 'active-call' : ''}`}
                  onClick={() => setInspectedDay('tuesday')}
                >
                  <div className="call-step-title">Tuesday Call (Click to inspect)</div>
                  <code className="call-step-code">pack_lunch(&quot;Sandwich&quot;)</code>
                  <span className="call-step-arrow">➔</span>
                </div>

                <div
                  className={`call-step-card ${inspectedDay === 'wednesday' ? 'active-call' : ''}`}
                  onClick={() => setInspectedDay('wednesday')}
                >
                  <div className="call-step-title">Wednesday Call (Click to inspect)</div>
                  <code className="call-step-code">pack_lunch(&quot;Pizza&quot;)</code>
                  <span className="call-step-arrow">➔</span>
                </div>
              </div>

              <div className="memory-target-column">
                <div className="same-list-card">
                  <div className="same-list-banner">One Shared List Object</div>
                  <div className="memory-state-label">{inspected.label}</div>
                  <div className="memory-list-preview">
                    <code>[{inspected.items.join(', ')}]</code>
                  </div>
                  <p className="memory-state-note">{inspected.note}</p>
                  <div className="memory-id-pill">
                    <span>Memory Address: </span>
                    <code>0x10AA</code>
                  </div>
                </div>
              </div>

              <div className="memory-sticky-column">
                <div className="yellow-sticky-note">
                  <p className="sticky-text">
                    Python creates the default list <code>[]</code> <strong>just once</strong> when reading the <code>def</code> statement — just like that one spare box left on the counter!
                  </p>
                  <div className="sticky-pin">📌</div>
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
                title="Next: How Guido Fixes the Code"
              >
                ➔
              </button>
            </div>
          </div>
        )}

        {/* ── SLIDE 7: Guido Shows How to Fix It in Code ── */}
        {slide === 7 && (
          <div className="story-slide slide-7 animate-fade">
            <SlideHeader
              colorClass="header-green"
              icon="✓"
              title="Guido Shows How to Fix the Code"
              subtitle="def pack_lunch(snack, lunchbox=None):"
              slide={7}
              onSelectSlide={setSlide}
            />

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
                    &quot;Now,&quot; Guido explained, &quot;using <code>None</code> as the default tells Python to create a brand-new list inside the function every single time you call it.&quot;
                  </p>
                </div>

                <div className="run-code-action-box">
                  <div className="run-controls-row">
                    <span className="run-prompt-label">Test the fixed function:</span>
                    <button
                      className="btn-green-run"
                      onClick={() => setCodeRun(true)}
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

        {/* ── SLIDE 8: How Does This Story Relate to Python? ── */}
        {slide === 8 && (
          <div className="story-slide slide-8 animate-fade">
            <SlideHeader
              colorClass="header-orange"
              icon="🌟"
              title="How Does This Story Relate to Python?"
              subtitle="The lunchbox is actually a Python list."
              slide={8}
              onSelectSlide={setSlide}
            />
            <div className="moral-banner-card">
              <span className="moral-quote-icon">🍱</span>
              <p className="moral-quote-text">
                <strong>The Moral of the Story:</strong> A mutable default argument is like leaving one lunchbox permanently on the kitchen counter. Every time someone asks for a lunchbox without bringing their own, Python hands them the same one. And if that lunchbox is a list, whatever you put inside stays there for the next person.
              </p>
            </div>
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
