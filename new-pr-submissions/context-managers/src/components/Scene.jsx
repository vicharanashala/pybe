// The Ninth Vault in cross-section, drawn in chalk on blueprint paper.
// Everything here is driven by the recorded trace: doors, Tock, alarms, the clock.

const W = 960
const GROUND = 128
const FLOOR = 318
const ROOM_TOP = 160

function layout(rooms) {
  const left = 150
  const right = 940
  const gap = 22
  const w = Math.min(300, (right - left - gap * (rooms.length - 1)) / rooms.length)
  const total = w * rooms.length + gap * (rooms.length - 1)
  const start = left + (right - left - total) / 2
  return rooms.map((name, i) => ({ name, x: start + i * (w + gap), w }))
}

function RoomProp({ name, x, w }) {
  const cx = x + w / 2
  if (name === 'vault' || name === 'coin cellar') {
    return (
      <g className="prop">
        {[0, 1, 2].map((i) => (
          <g key={i}>
            {[0, 1, 2, 3].slice(0, 4 - i).map((j) => (
              <ellipse key={j} cx={cx + 50 + i * 26} cy={FLOOR - 8 - j * 7} rx="11" ry="4" />
            ))}
          </g>
        ))}
      </g>
    )
  }
  if (name === 'lantern room') {
    return (
      <g className="prop">
        <line x1={cx + 70} y1={ROOM_TOP + 4} x2={cx + 70} y2={ROOM_TOP + 40} />
        <path d={`M${cx + 58} ${ROOM_TOP + 40} h24 l-4 36 h-16 z`} />
        <circle className="flame" cx={cx + 70} cy={ROOM_TOP + 60} r="5" />
      </g>
    )
  }
  if (name === 'tower gate') {
    return (
      <g className="prop">
        {[0, 1, 2, 3].map((i) => (
          <line key={i} x1={cx + 44 + i * 12} y1={ROOM_TOP + 30} x2={cx + 44 + i * 12} y2={FLOOR - 4} />
        ))}
        <line x1={cx + 38} y1={ROOM_TOP + 60} x2={cx + 86} y2={ROOM_TOP + 60} />
      </g>
    )
  }
  return (
    <g className="prop">
      <circle cx={cx + 66} cy={ROOM_TOP + 70} r="26" />
      <circle cx={cx + 66} cy={ROOM_TOP + 70} r="8" />
      {[0, 45, 90, 135].map((a) => (
        <line key={a} x1={cx + 66} y1={ROOM_TOP + 40} x2={cx + 66} y2={ROOM_TOP + 100} transform={`rotate(${a} ${cx + 66} ${ROOM_TOP + 70})`} />
      ))}
    </g>
  )
}

function Room({ name, x, w, state, dawn, smoky }) {
  const open = state === 'open'
  const doorX = x + w / 2 - 70
  return (
    <g className={`room ${open ? 'is-open' : ''} ${open && dawn ? 'is-guilty' : ''}`}>
      <rect className="room-wall" x={x} y={ROOM_TOP} width={w} height={FLOOR - ROOM_TOP} />
      <text className="room-label" x={x + 12} y={ROOM_TOP + 20}>{name.toUpperCase()}</text>
      <RoomProp name={name} x={x} w={w} />
      <rect className="door-light" x={doorX} y={FLOOR - 104} width="56" height="104" />
      <g className="door" style={{ transformOrigin: `${doorX}px ${FLOOR}px` }}>
        <rect x={doorX} y={FLOOR - 104} width="56" height="104" />
        <line x1={doorX + 6} y1={FLOOR - 70} x2={doorX + 50} y2={FLOOR - 70} />
        <line x1={doorX + 6} y1={FLOOR - 34} x2={doorX + 50} y2={FLOOR - 34} />
        <circle cx={doorX + 46} cy={FLOOR - 52} r="3" />
      </g>
      {smoky && (
        <g className="smoke">
          <circle cx={x + w / 2} cy={ROOM_TOP + 40} r="16" />
          <circle cx={x + w / 2 + 22} cy={ROOM_TOP + 30} r="12" />
          <circle cx={x + w / 2 - 18} cy={ROOM_TOP + 28} r="10" />
        </g>
      )}
    </g>
  )
}

function Tock({ x, running, worried }) {
  return (
    <g className={`tock ${running ? 'is-running' : ''}`} style={{ transform: `translate(${x}px, ${FLOOR}px)` }}>
      <g className="tock-body">
        <line className="leg l" x1="-6" y1="-14" x2="-8" y2="0" />
        <line className="leg r" x1="6" y1="-14" x2="8" y2="0" />
        <rect x="-14" y="-44" width="28" height="32" rx="9" />
        <circle className="tock-face" cx="0" cy="-30" r="9" />
        <line x1="0" y1="-30" x2="0" y2="-36" />
        <line x1="0" y1="-30" x2="4" y2="-28" />
        <g className="tock-key" style={{ transformOrigin: '16px -28px' }}>
          <line x1="14" y1="-28" x2="24" y2="-28" />
          <circle cx="27" cy="-28" r="4" />
        </g>
        {worried && <text className="tock-worry" x="-4" y="-52">?</text>}
      </g>
    </g>
  )
}

export default function Scene({ rooms, state, resetting }) {
  const placed = layout(rooms)
  const kind = state.trouble?.kind
  const posOf = (where) => {
    if (where === 'stairs') return 62
    if (where === 'hall') return 124
    const r = placed.find((p) => p.name === where)
    return r ? r.x + r.w / 2 - 14 : 124
  }
  const hourAngle = 330 + state.progress * 210 // 11 o'clock to 6 o'clock
  const minuteAngle = state.progress * 360 * 7
  const sky = state.dawn === 'safe' ? 'dawn' : 'night'

  return (
    <svg className={`scene sky-${sky} trouble-${kind || 'none'} ${resetting ? 'is-resetting' : ''}`} viewBox={`0 0 ${W} 340`} role="img"
      aria-label={`The vault. ${rooms.map((r) => `${r} is ${state.doors[r] || 'shut'}`).join(', ')}.`}>
      <defs>
        <filter id="chalk">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="2.2" />
        </filter>
        <linearGradient id="dawnSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6b26b" stopOpacity="0.55" />
          <stop offset="1" stopColor="#f6b26b" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect className="sky-wash" x="0" y="0" width={W} height={GROUND} fill="url(#dawnSky)" />

      <g filter="url(#chalk)" className="chalk">
        {/* the town above ground */}
        <path className="town" d={`M0 ${GROUND} h40 v-30 h30 v18 h26 v-40 l16 -14 l16 14 v40 h30 v-22 h40 v22 h280 v-26 h36 v26 h60 v-18 h40 v18 h300 v-34 h30 v34 h16`} />
        {/* the clock tower */}
        <g className="tower">
          <path d={`M440 ${GROUND} v-92 l40 -26 l40 26 v92`} />
          <circle className="clock-face" cx="480" cy="62" r="20" />
          <line className="hand hour" x1="480" y1="62" x2="480" y2="50" style={{ transform: `rotate(${hourAngle}deg)`, transformOrigin: '480px 62px' }} />
          <line className="hand minute" x1="480" y1="62" x2="480" y2="46" style={{ transform: `rotate(${minuteAngle}deg)`, transformOrigin: '480px 62px' }} />
          <path className="bell" d="M470 112 q10 -16 20 0 z" />
        </g>
        {kind === 'FalseAlarm' && (
          <g className="cat">
            <line x1="480" y1="112" x2="480" y2="124" />
            <path d="M474 124 q6 -8 12 0 q0 8 -6 8 q-6 0 -6 -8 m1 -2 l2 -4 l2 4 m4 0 l2 -4 l2 4" />
          </g>
        )}
        <line className="ground" x1="0" y1={GROUND} x2={W} y2={GROUND} />

        {/* the stairs up to town, where Tock runs on an alarm */}
        <g className="stairs">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${30 + i * 13} ${FLOOR - i * 31} h13 v-31`} />
          ))}
          <text x="24" y={FLOOR + 16}>STAIRS</text>
        </g>

        {placed.map((p) => (
          <Room key={p.name} {...p} state={state.doors[p.name]} dawn={state.dawn === 'open'} smoky={kind === 'Smoke' && p.name === 'lantern room'} />
        ))}
        <line className="floor" x1="0" y1={FLOOR} x2={W} y2={FLOOR} />
        <Tock x={posOf(state.tock)} running={state.tock === 'stairs' && !state.dawn} worried={kind === 'torn'} />
      </g>
      <rect className="alarm-wash" x="0" y={GROUND} width={W} height={340 - GROUND} />
    </svg>
  )
}
