import React from 'react';
import { PrincessId } from '../types';
import { DRESS_UP_ITEMS, PRINCESSES } from '../data/catalog';

interface PrincessAvatarProps {
  princess: PrincessId;
  size?: number;
  mood?: 'happy' | 'cheering' | 'thinking';
  equipped?: {
    crown?: string;
    dress?: string;
    wand?: string;
    pet?: string;
    aura?: string;
  };
  showPet?: boolean;
  showWand?: boolean;
  className?: string;
  onClick?: () => void;
}

export const PrincessAvatar: React.FC<PrincessAvatarProps> = ({
  princess,
  size = 180,
  mood = 'happy',
  equipped,
  showPet = false,
  showWand = true,
  className = '',
  onClick
}) => {
  const info = PRINCESSES[princess];
  const crownItem = DRESS_UP_ITEMS.find((i) => i.id === equipped?.crown);
  const dressItem = DRESS_UP_ITEMS.find((i) => i.id === equipped?.dress);
  const wandItem = DRESS_UP_ITEMS.find((i) => i.id === equipped?.wand);
  const petItem = DRESS_UP_ITEMS.find((i) => i.id === equipped?.pet);
  const auraItem = DRESS_UP_ITEMS.find((i) => i.id === equipped?.aura);

  const dressMain =
    dressItem && dressItem.id !== 'dress-default' ? dressItem.primaryColor : info.dressPrimary;
  const dressAccent =
    dressItem && dressItem.id !== 'dress-default'
      ? dressItem.secondaryColor || '#fef08a'
      : info.dressSecondary;

  const isCheering = mood === 'cheering';
  const uid = `pr-${princess}-${size}`;

  return (
    <div
      onClick={onClick}
      className={`${isCheering ? 'anim-cheer' : 'anim-float-gentle'} ${className}`}
      style={{
        width: size,
        height: size,
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: onClick ? 'pointer' : 'default',
        flexShrink: 0
      }}
    >
      <svg
        viewBox="0 0 220 240"
        width={size}
        height={size}
        style={{ overflow: 'visible', filter: 'drop-shadow(0 8px 14px rgba(88,28,135,0.18))' }}
      >
        <defs>
          <linearGradient id={`${uid}-gown`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={dressMain} />
            <stop offset="100%" stopColor={dressAccent} />
          </linearGradient>
          <radialGradient id={`${uid}-glow`} cx="50%" cy="45%" r="50%">
            <stop offset="0%" stopColor={auraItem?.primaryColor || '#fef08a'} stopOpacity="0.45" />
            <stop offset="100%" stopColor={auraItem?.primaryColor || '#fef08a'} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Magical Aura Halo */}
        <circle cx="110" cy="122" r="95" fill={`url(#${uid}-glow)`} />

        {/* Aura particles */}
        {auraItem?.id === 'aura-hearts' ? (
          <g fill="#fb7185" opacity="0.85">
            <text x="22" y="70" fontSize="18" className="anim-twinkle">💕</text>
            <text x="176" y="64" fontSize="16" className="anim-twinkle">💖</text>
            <text x="28" y="170" fontSize="15" className="anim-twinkle">💗</text>
          </g>
        ) : auraItem?.id === 'aura-snow' ? (
          <g opacity="0.9">
            <text x="20" y="68" fontSize="18" className="anim-twinkle">❄️</text>
            <text x="174" y="64" fontSize="18" className="anim-twinkle">❄️</text>
            <text x="24" y="168" fontSize="15" className="anim-twinkle">✨</text>
          </g>
        ) : auraItem?.id === 'aura-rainbow' ? (
          <g opacity="0.9">
            <text x="18" y="66" fontSize="18" className="anim-twinkle">🌈</text>
            <text x="176" y="68" fontSize="18" className="anim-twinkle">⭐</text>
            <text x="22" y="166" fontSize="16" className="anim-twinkle">✨</text>
          </g>
        ) : (
          <g fill="#facc15">
            <polygon points="32,58 35,66 43,69 35,72 32,80 29,72 21,69 29,66" className="anim-twinkle" />
            <polygon points="186,62 189,69 196,72 189,75 186,82 183,75 176,72 183,69" className="anim-twinkle" />
            <circle cx="38" cy="158" r="4" fill="#fef08a" className="anim-twinkle" />
            <circle cx="182" cy="152" r="4" fill="#ffffff" className="anim-twinkle" />
          </g>
        )}

        {/* BACK HAIR (unique silhouette per princess!) */}
        {princess === 'snowwhite' && (
          <g>
            {/* Fluffy dark bob hair */}
            <ellipse cx="110" cy="88" rx="50" ry="44" fill="#1e1b4b" />
            <circle cx="67" cy="106" r="18" fill="#1e1b4b" />
            <circle cx="153" cy="106" r="18" fill="#1e1b4b" />
          </g>
        )}
        {princess === 'rapunzel' && (
          <g>
            {/* Flowing long golden hair & braid with little flowers */}
            <path
              d="M66 78 Q50 140 58 214 Q84 222 100 206 Q92 140 88 92 Z"
              fill="#fbbf24"
              stroke="#d97706"
              strokeWidth="2.5"
            />
            <path
              d="M154 78 Q170 140 164 214 Q142 222 126 206 Q134 140 132 92 Z"
              fill="#f59e0b"
              stroke="#d97706"
              strokeWidth="2.5"
            />
            <circle cx="65" cy="146" r="5" fill="#f472b6" />
            <circle cx="63" cy="176" r="5" fill="#c084fc" />
            <circle cx="156" cy="154" r="5" fill="#f472b6" />
            <circle cx="154" cy="184" r="5" fill="#fef08a" />
            <ellipse cx="110" cy="80" rx="46" ry="40" fill="#fbbf24" />
          </g>
        )}
        {princess === 'cinderella' && (
          <g>
            {/* Classic golden princess bun updo */}
            <circle cx="110" cy="36" r="22" fill="#fcd34d" stroke="#eab308" strokeWidth="2.5" />
            <ellipse cx="110" cy="80" rx="46" ry="40" fill="#fcd34d" />
            <path d="M68 62 Q110 42 152 62" fill="none" stroke="#38bdf8" strokeWidth="7" strokeLinecap="round" />
          </g>
        )}
        {princess === 'elsa' && (
          <g>
            {/* Shimmering icy-blue transparent cape + platinum side braid */}
            <path
              d="M72 130 L34 224 Q110 238 186 224 L148 130 Z"
              fill="#bae6fd"
              opacity="0.65"
            />
            <ellipse cx="110" cy="78" rx="46" ry="40" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="2" />
            {/* Side braid over shoulder */}
            <path
              d="M148 92 Q168 134 156 190 Q146 196 140 184 Q148 140 136 102 Z"
              fill="#f8fafc"
              stroke="#94a3b8"
              strokeWidth="2"
            />
            <circle cx="152" cy="134" r="4" fill="#38bdf8" />
            <circle cx="154" cy="162" r="4" fill="#7dd3fc" />
          </g>
        )}

        {/* BALLGOWN & BODICE */}
        <g>
          {/* Full skirt */}
          <path
            d="M78 142 Q110 134 142 142 L172 222 Q110 236 48 222 Z"
            fill={`url(#${uid}-gown)`}
            stroke="#ffffff"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Skirt glossy drape lines */}
          <path d="M96 154 L84 222" stroke="rgba(255,255,255,0.45)" strokeWidth="3" strokeLinecap="round" />
          <path d="M124 154 L136 222" stroke="rgba(255,255,255,0.45)" strokeWidth="3" strokeLinecap="round" />
          {/* Snow White signature yellow skirt accent if default dress */}
          {princess === 'snowwhite' && (!dressItem || dressItem.id === 'dress-default') && (
            <path
              d="M78 148 Q110 140 142 148 L170 222 Q110 236 50 222 Z"
              fill="#facc15"
              stroke="#ffffff"
              strokeWidth="3"
            />
          )}
          {/* Bodice */}
          <path
            d="M84 126 Q110 118 136 126 L142 152 Q110 162 78 152 Z"
            fill={dressMain}
            stroke="#ffffff"
            strokeWidth="3"
          />
          {/* Heart / Jewel brooch */}
          <polygon points="110,132 117,140 110,148 103,140" fill="#fef08a" stroke="#ffffff" strokeWidth="2" />
          {/* Puff sleeves */}
          <circle cx="77" cy="136" r="14" fill={dressMain} stroke="#ffffff" strokeWidth="2.5" />
          <circle cx="143" cy="136" r="14" fill={dressMain} stroke="#ffffff" strokeWidth="2.5" />
          {/* Arms */}
          <path
            d={isCheering ? 'M68 140 Q48 112 52 94' : 'M68 140 Q54 156 62 172'}
            fill="none"
            stroke="#fed7aa"
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d={isCheering ? 'M152 140 Q172 112 168 94' : 'M152 140 Q168 150 174 136'}
            fill="none"
            stroke="#fed7aa"
            strokeWidth="10"
            strokeLinecap="round"
          />
        </g>

        {/* MAGIC WAND in right hand */}
        {showWand && (
          <g transform={isCheering ? 'translate(168, 92) rotate(-18)' : 'translate(174, 134) rotate(-25)'}>
            <line x1="0" y1="0" x2="0" y2="-42" stroke="#fde047" strokeWidth="5" strokeLinecap="round" />
            {wandItem?.id === 'wand-heart' ? (
              <text x="-11" y="-36" fontSize="22">💖</text>
            ) : wandItem?.id === 'wand-snowflake' ? (
              <text x="-11" y="-36" fontSize="22">❄️</text>
            ) : wandItem?.id === 'wand-butterfly' ? (
              <text x="-11" y="-36" fontSize="22">🦋</text>
            ) : (
              <polygon
                points="0,-58 5,-46 18,-46 8,-38 12,-26 0,-34 -12,-26 -8,-38 -18,-46 -5,-46"
                fill={wandItem?.primaryColor || '#facc15'}
                stroke="#ffffff"
                strokeWidth="2"
              />
            )}
          </g>
        )}

        {/* NECK & FACE */}
        <rect x="102" y="110" width="16" height="18" rx="6" fill="#fed7aa" />
        <ellipse cx="110" cy="88" rx="35" ry="33" fill="#ffedd5" stroke="#fdba74" strokeWidth="1.5" />

        {/* Rosy cheeks */}
        <ellipse cx="86" cy="96" rx="7" ry="4.5" fill="#fb7185" opacity="0.45" />
        <ellipse cx="134" cy="96" rx="7" ry="4.5" fill="#fb7185" opacity="0.45" />

        {/* Cute expressive eyes */}
        <g className="princess-eyes">
          <ellipse cx="95" cy="86" rx="6.5" ry="8" fill="#1e1b4b" />
          <circle cx="97" cy="83" r="2.6" fill="#ffffff" />
          <circle cx="93" cy="89" r="1.4" fill="#ffffff" />

          <ellipse cx="125" cy="86" rx="6.5" ry="8" fill="#1e1b4b" />
          <circle cx="127" cy="83" r="2.6" fill="#ffffff" />
          <circle cx="123" cy="89" r="1.4" fill="#ffffff" />
        </g>

        {/* Little eyelashes */}
        <path d="M88 80 L84 77" stroke="#1e1b4b" strokeWidth="2" strokeLinecap="round" />
        <path d="M132 80 L136 77" stroke="#1e1b4b" strokeWidth="2" strokeLinecap="round" />

        {/* Smile */}
        {isCheering ? (
          <path d="M98 100 Q110 116 122 100 Z" fill="#f43f5e" stroke="#be123c" strokeWidth="2" />
        ) : mood === 'thinking' ? (
          <circle cx="113" cy="104" r="4.2" fill="#fb7185" />
        ) : (
          <path d="M99 101 Q110 112 121 101" fill="none" stroke="#be123c" strokeWidth="3.2" strokeLinecap="round" />
        )}

        {/* FRONT BANGS / FRINGE */}
        <path
          d="M74 78 Q88 54 110 62 Q132 54 146 78 Q134 64 110 68 Q86 64 74 78 Z"
          fill={info.hairColor}
        />

        {/* CROWN / HEADPIECE */}
        {crownItem?.id === 'crown-ruby' || (princess === 'snowwhite' && !crownItem) ? (
          <g transform="translate(110, 48)">
            <ellipse cx="-16" cy="0" rx="14" ry="9" fill="#f43f5e" stroke="#ffffff" strokeWidth="2" transform="rotate(-15)" />
            <ellipse cx="16" cy="0" rx="14" ry="9" fill="#f43f5e" stroke="#ffffff" strokeWidth="2" transform="rotate(15)" />
            <circle cx="0" cy="1" r="7" fill="#e11d48" stroke="#ffffff" strokeWidth="2" />
          </g>
        ) : crownItem?.id === 'crown-flower' ? (
          <g transform="translate(110, 50)">
            <text x="-30" y="6" fontSize="18">🌸</text>
            <text x="-10" y="0" fontSize="20">🌺</text>
            <text x="12" y="6" fontSize="18">🌼</text>
          </g>
        ) : crownItem?.id === 'crown-ice' ? (
          <g transform="translate(110, 46)">
            <path d="M-24 12 L-16 -6 L-6 6 L0 -14 L6 6 L16 -6 L24 12 Z" fill="#7dd3fc" stroke="#ffffff" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="0" cy="-14" r="4.5" fill="#e0f2fe" />
          </g>
        ) : (
          <g transform="translate(110, 46)">
            <path
              d="M-24 12 L-17 -5 L-7 6 L0 -12 L7 6 L17 -5 L24 12 Z"
              fill={crownItem?.primaryColor || '#facc15'}
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <circle cx="0" cy="-12" r="4.5" fill={crownItem?.secondaryColor || '#ec4899'} />
            <circle cx="-17" cy="-5" r="3" fill="#38bdf8" />
            <circle cx="17" cy="-5" r="3" fill="#38bdf8" />
          </g>
        )}

        {/* ADORABLE PET COMPANION */}
        {showPet && petItem && (
          <g transform="translate(24, 178)" className="anim-float">
            <circle cx="18" cy="18" r="22" fill="rgba(255,255,255,0.85)" stroke={petItem.primaryColor} strokeWidth="3" />
            <text x="4" y="27" fontSize="26">{petItem.emoji}</text>
          </g>
        )}
      </svg>
    </div>
  );
};
