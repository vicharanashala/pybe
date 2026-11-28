type CharacterName = 'Alex' | 'Mira';
type Mood = 'welcoming' | 'curious' | 'explaining' | 'excited';

type Props = {
  name: CharacterName;
  mood?: Mood;
  size?: 'small' | 'medium' | 'large';
  speaking?: boolean;
  imageSrc?: string;
  displayName?: string;
};

export function Character({ name, mood = 'welcoming', size = 'medium', speaking = false, imageSrc, displayName }: Props) {
  const isMira = name === 'Mira';
  const palette = isMira
    ? { hair: '#34243b', skin: '#d99b78', shirt: '#6c9e9b', accent: '#e9c47c', trousers: '#293b55' }
    : { hair: '#493329', skin: '#c98768', shirt: '#477b9a', accent: '#e8bd70', trousers: '#27364d' };

  return (
    <div className={`character character-${name.toLowerCase()} character-${size} mood-${mood}${speaking ? ' is-speaking' : ''}${imageSrc ? ' character-portrait' : ''}`} role="img" aria-label={`${displayName ?? name}, animated museum character`}>
      <span className="character-shadow" />
      {imageSrc ? <img className="character-art character-image" src={imageSrc} alt="" /> : <svg className="character-art" viewBox="0 0 180 280" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id={`${name}-shirt`} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0" stopColor={palette.shirt} />
            <stop offset="1" stopColor={isMira ? '#426e75' : '#315a79'} />
          </linearGradient>
          <linearGradient id={`${name}-hair`} x1="0" x2="1">
            <stop offset="0" stopColor={palette.hair} />
            <stop offset="1" stopColor={isMira ? '#60435e' : '#76513b'} />
          </linearGradient>
        </defs>
        {/* legs and shoes */}
        <path d="M64 190 L62 245 Q60 254 52 258 L45 263 Q43 269 51 271 L83 271 Q91 268 87 260 L89 211 Z" fill={palette.trousers}/>
        <path d="M111 190 L119 244 Q122 252 131 257 L139 261 Q145 267 137 271 L105 271 Q97 268 101 259 L91 210 Z" fill={palette.trousers}/>
        <path d="M47 258 Q63 251 86 260 L88 268 Q70 276 47 270 Q41 266 47 258Z" fill="#d7b879"/>
        <path d="M104 259 Q123 252 140 260 Q147 266 139 271 Q116 276 102 269Z" fill="#d7b879"/>
        {/* body */}
        <path d="M54 112 Q90 96 126 112 L137 191 Q92 208 43 191 Z" fill={`url(#${name}-shirt)`} stroke="#1a2638" strokeWidth="3"/>
        <path d="M82 111 L90 133 L99 111" fill="none" stroke={palette.accent} strokeWidth="4" strokeLinecap="round"/>
        <path d="M89 135 L89 189" stroke="#ffffff" strokeOpacity=".2" strokeWidth="2"/>
        <circle cx="112" cy="151" r="3" fill={palette.accent}/>
        {/* arms */}
        <path className="character-arm character-arm-left" d="M54 121 Q37 135 34 164 L29 184" fill="none" stroke={palette.skin} strokeWidth="15" strokeLinecap="round"/>
        <path className="character-arm character-arm-right" d={mood === 'explaining' || mood === 'welcoming' ? "M126 121 Q145 124 151 105 L158 91" : "M126 121 Q143 140 145 163 L151 181"} fill="none" stroke={palette.skin} strokeWidth="15" strokeLinecap="round"/>
        <circle cx="29" cy="185" r="8" fill={palette.skin}/>
        <circle cx={mood === 'explaining' || mood === 'welcoming' ? 159 : 151} cy={mood === 'explaining' || mood === 'welcoming' ? 90 : 182} r="8" fill={palette.skin}/>
        {/* neck and head */}
        <path d="M77 99 L77 117 Q90 128 103 117 L102 98" fill={palette.skin}/>
        <ellipse cx="90" cy="69" rx="42" ry="49" fill={palette.skin}/>
        {/* ears */}
        <ellipse cx="48" cy="75" rx="7" ry="12" fill={palette.skin}/>
        <ellipse cx="132" cy="75" rx="7" ry="12" fill={palette.skin}/>
        {/* hair */}
        {isMira ? (
          <path d="M48 77 Q37 20 89 18 Q143 16 134 83 L125 108 Q118 88 120 65 Q96 82 62 64 Q61 89 54 107 Z" fill={`url(#${name}-hair)`}/>
        ) : (
          <path d="M49 68 Q39 20 83 17 Q122 8 134 45 L130 70 Q113 55 101 42 Q83 62 52 59 Z" fill={`url(#${name}-hair)`}/>
        )}
        {/* face */}
        <g className="character-eyes">
          <ellipse cx="74" cy="72" rx="4" ry="5" fill="#302a2b"/>
          <ellipse cx="106" cy="72" rx="4" ry="5" fill="#302a2b"/>
        </g>
        {mood === 'curious' && <path d="M67 61 Q74 57 81 62 M99 62 Q106 57 113 61" fill="none" stroke="#493329" strokeWidth="2.5" strokeLinecap="round"/>}
        <path className="character-mouth" d={mood === 'curious' ? "M81 91 Q91 99 101 91" : "M81 90 Q91 101 101 90"} fill="none" stroke="#8f514d" strokeWidth="3" strokeLinecap="round"/>
        <path d="M89 76 L86 84" stroke="#b87565" strokeWidth="2" strokeLinecap="round"/>
        {isMira && <path d="M47 50 Q30 89 47 124" fill="none" stroke={palette.hair} strokeWidth="8" strokeLinecap="round"/>}
        {/* small museum pin */}
        <path d="M111 145 l5 5 -5 5 -5 -5Z" fill={palette.accent}/>
      </svg>}
      <span className="character-aura" />
    </div>
  );
}
