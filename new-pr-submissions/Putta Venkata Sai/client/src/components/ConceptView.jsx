// ConceptView.jsx — the conceptual mapping table + deep explanation
import CodeBlock from './CodeBlock.jsx';

const TABLE = [
  { story: '🍱 The lunchbox', python: 'List object []' },
  { story: "🏫 The kitchen's default lunchbox", python: 'Default argument lunchbox=[]' },
  { story: '🥡 Packing food', python: 'lunchbox.append(snack)' },
  { story: '📅 Monday, Tuesday, Wednesday', python: 'Multiple function calls' },
  { story: '😱 Lunchbox remembering previous meals', python: 'Same mutable list retaining modifications across calls' },
  { story: '🔁 Python reusing the lunchbox', python: 'Reusing the same default argument object' },
  { story: '🆕 Giving the kitchen a fresh lunchbox', python: 'Creating a new list inside the function body' },
];

const WRONG = `def pack_lunch(snack, lunchbox=[]):
    # ❌ 'lunchbox' is created ONCE when Python
    #    reads this 'def' statement.
    lunchbox.append(snack)
    return lunchbox`;

const RIGHT = `def pack_lunch(snack, lunchbox=None):
    # ✅ 'None' is immutable — safe as a sentinel.
    if lunchbox is None:
        lunchbox = []   # fresh list, made right here
    lunchbox.append(snack)
    return lunchbox`;

const INSPECT = `# You can inspect the default yourself:
print(pack_lunch.__defaults__)
# After 3 calls: (['Apple', 'Sandwich', 'Pizza'],)
# The list lives inside the function object!`;

const ALTERNATIVE = `# Alternative: use a tuple sentinel (also fine)
def pack_lunch(snack, lunchbox=None):
    if lunchbox is None:
        lunchbox = []
    lunchbox.append(snack)
    return lunchbox

# Passing your own lunchbox still works:
my_box = ['Cookie']
print(pack_lunch("Milk", my_box))
# ['Cookie', 'Milk']`;

export default function ConceptView() {
  return (
    <div>
      {/* Story-to-Python table */}
      <div className="card">
        <div className="card-title">🗺 Story → Python Concept Map</div>
        <div style={{ overflowX: 'auto' }}>
          <table className="concept-table">
            <thead>
              <tr>
                <th>Story element</th>
                <th>Python concept</th>
              </tr>
            </thead>
            <tbody>
              {TABLE.map((row, i) => (
                <tr key={i}>
                  <td>{row.story}</td>
                  <td><code>{row.python}</code></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Core rule */}
      <div className="card">
        <div className="card-title">⚙️ The Core Rule</div>
        <div className="callout warning">
          <span className="callout-icon">⚠️</span>
          <span>
            Python evaluates default argument values <strong>once</strong> — when the{' '}
            <code>def</code> statement is executed — <em>not</em> every time the function is called.
          </span>
        </div>

        <p className="mt-2" style={{ color: 'var(--text-mid)', fontSize: '0.95rem' }}>
          This is fine for <strong>immutable</strong> defaults like <code>None</code>, <code>0</code>,{' '}
          <code>""</code>, <code>True</code>, or tuples — they can't be modified in-place.
          But <strong>mutable</strong> defaults like <code>[]</code>, <code>{'{}'}</code>, or{' '}
          custom objects are shared across every call that doesn't pass an argument.
        </p>

        <CodeBlock code={WRONG} label="❌ Buggy" />
        <CodeBlock code={RIGHT} label="✅ Fixed" />
      </div>

      {/* Inspect the evidence */}
      <div className="card">
        <div className="card-title">🔬 Inspect the Evidence</div>
        <p style={{ color: 'var(--text-mid)', fontSize: '0.9rem', marginBottom: '0.75rem' }}>
          Every Python function stores its defaults in a <code>.__defaults__</code> tuple.
          You can prove the list is shared right inside your REPL:
        </p>
        <CodeBlock code={INSPECT} label="Python REPL" />
        <div className="callout info mt-1">
          <span className="callout-icon">🧠</span>
          <span>
            The <code>__defaults__</code> tuple is created <em>at function definition time</em> and
            lives on the function object. Each call that skips the argument gets a reference to that
            same contained object — no copy, no reset.
          </span>
        </div>
      </div>

      {/* Pattern deep-dive */}
      <div className="card">
        <div className="card-title">📐 The Full Pattern + Bonus</div>
        <p style={{ color: 'var(--text-mid)', fontSize: '0.9rem', marginBottom: '0.75rem' }}>
          The <code>None</code>-sentinel pattern is idiomatic Python. It also supports the
          intentional use-case of passing your own container:
        </p>
        <CodeBlock code={ALTERNATIVE} label="Complete pattern" />

        <div className="callout tip mt-1">
          <span className="callout-icon">✨</span>
          <div>
            <strong>Golden rule:</strong> Never use a mutable object (<code>[]</code>,{' '}
            <code>{'{}'}</code>, <code>set()</code>, custom class instances) as a default
            argument value. Use <code>None</code> and initialize inside the function.
          </div>
        </div>
      </div>
    </div>
  );
}

