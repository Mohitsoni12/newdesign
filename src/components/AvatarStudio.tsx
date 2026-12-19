import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  X,
  Shuffle,
  Smile,
  User,
  Eye,
  Scissors,
  Glasses,
  Crown,
  Shirt,
  Palette,
  Sparkles,
  Check,
} from 'lucide-react';
import { AvatarConfig } from '../data/eliteData';

export const AVATAR_SKIN_SWATCHES = [
  '#FDE2D2',
  '#F3C9AE',
  '#E4AC84',
  '#C6865A',
  '#9A5F3D',
  '#6B3E26',
];

export const AVATAR_EYE_SWATCHES = [
  '#231F22',
  '#5C3724',
  '#8B5E34',
  '#B87A2B',
  '#4A7C59',
  '#43689B',
  '#9E2834',
];

export const AVATAR_HAIR_SWATCHES = [
  '#1F1E24',
  '#4A2E20',
  '#7A482B',
  '#B56233',
  '#D9A557',
  '#AD303C',
  '#5B4B8A',
  '#E4DFE5',
];

export const AVATAR_ACCENT_SWATCHES = [
  '#C93D4C',
  '#24232B',
  '#3A6EA5',
  '#2E7D5B',
  '#8E44AD',
  '#D48B2A',
  '#E8E2E4',
];

export const AVATAR_BG_SWATCHES = [
  '#F5D8DC',
  '#FDE6C4',
  '#F8CFC0',
  '#F5B7C6',
  '#E6C7F5',
  '#C9D9F8',
  '#C5ECE4',
  '#D6EDC2',
  '#F7EBA8',
  '#F2C4A0',
  '#E598A5',
  '#B997E3',
  '#8DB9E8',
  '#88D1BE',
  '#A5D18E',
  '#DFBA74',
  '#C93D4C',
  '#52386E',
  '#294A6B',
  '#222129',
];

function shadeHex(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return hex;
  const num = parseInt(clean, 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, v));
  const r = clamp((num >> 16) + amount);
  const g = clamp(((num >> 8) & 0xff) + amount);
  const b = clamp((num & 0xff) + amount);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

interface AvatarRendererProps {
  config: AvatarConfig;
  className?: string;
  showBg?: boolean;
  showHalo?: boolean;
  cropMode?: 'bust' | 'face';
}

export const AvatarRenderer: React.FC<AvatarRendererProps> = ({
  config,
  className = 'w-full h-full',
  showBg = false,
  showHalo = false,
  cropMode = 'bust',
}) => {
  const skin = config.skinColor;
  const skinShadow = shadeHex(skin, -24);
  const hair = config.hairColor;
  const hairHi = shadeHex(hair, 28);
  const clothes = config.clothesColor;
  const clothesShadow = shadeHex(clothes, -28);
  const headAcc = config.headwearColor;
  const headAccShadow = shadeHex(headAcc, -26);
  const glassColor = config.glassesColor;

  // Body shoulder width & slope by bodyStyle (0..4)
  const shoulderW = [42, 49, 55, 52, 60][config.bodyStyle] ?? 49;
  const shoulderY = [148, 144, 142, 145, 140][config.bodyStyle] ?? 144;

  // Face head paths by faceShape (0..4)
  const facePaths = [
    'M 62 96 C 62 63 138 63 138 96 C 138 124 122 140 100 140 C 78 140 62 124 62 96 Z', // 0: Soft rounded
    'M 65 94 C 65 62 135 62 135 94 C 135 126 118 143 100 143 C 82 143 65 126 65 94 Z', // 1: Classic oval
    'M 60 95 C 60 64 140 64 140 95 C 140 120 126 138 100 138 C 74 138 60 120 60 95 Z', // 2: Wide chibi
    'M 64 95 C 64 62 136 62 136 95 L 132 120 Q 124 138 100 142 Q 76 138 68 120 Z', // 3: Sculpted jaw
    'M 63 92 C 63 63 137 63 137 92 C 137 118 119 139 100 142 C 81 139 63 118 63 92 Z', // 4: Pointed anime chin
  ];
  const facePath = facePaths[config.faceShape] ?? facePaths[0];

  const isFemale = config.gender === 'female';
  const viewBox = cropMode === 'face' ? '34 26 132 132' : '0 0 200 200';

  const renderBackHair = () => {
    switch (config.hairStyle) {
      case 2: // High bun
        return (
          <g>
            <circle cx="100" cy="40" r="22" fill={hair} />
            <ellipse cx="100" cy="54" rx="18" ry="6" fill={headAcc} />
            <path d="M 56 96 C 54 62 146 62 144 96 C 144 122 136 136 130 142 L 70 142 C 64 136 56 122 56 96 Z" fill={hair} />
          </g>
        );
      case 4: // Long flowing waves
        return (
          <path
            d="M 52 94 C 50 52 150 52 148 94 C 154 124 152 154 140 166 L 60 166 C 48 154 46 124 52 94 Z"
            fill={hair}
          />
        );
      case 5: // Twin tails / side waves
        return (
          <g>
            <path d="M 58 84 C 34 90 30 132 46 154 C 54 146 62 124 62 102 Z" fill={hair} />
            <path d="M 142 84 C 166 90 170 132 154 154 C 146 146 138 124 138 102 Z" fill={hair} />
            <circle cx="56" cy="84" r="6" fill={headAcc} />
            <circle cx="144" cy="84" r="6" fill={headAcc} />
            <path d="M 56 92 C 56 54 144 54 144 92 L 140 120 L 60 120 Z" fill={hair} />
          </g>
        );
      case 9: // Sleek bob
        return (
          <path
            d="M 54 92 C 54 54 146 54 146 92 C 148 118 142 138 130 144 L 70 144 C 58 138 52 118 54 92 Z"
            fill={hair}
          />
        );
      default:
        return (
          <path
            d="M 57 92 C 57 54 143 54 143 92 C 143 108 139 116 134 120 L 66 120 C 61 116 57 108 57 92 Z"
            fill={hair}
          />
        );
    }
  };

  const renderFrontHair = () => {
    switch (config.hairStyle) {
      case 0: // Messy COTE spikes (signature PDF hero hair)
        return (
          <g>
            <path
              d="M 56 96 C 52 68 68 46 96 48 C 110 40 132 48 140 66 C 148 76 145 92 142 98 C 138 82 126 74 114 78 C 104 68 90 76 80 86 C 72 78 62 84 56 96 Z"
              fill={hair}
            />
            <path
              d="M 74 58 Q 92 50 112 58"
              fill="none"
              stroke={hairHi}
              strokeWidth="3.5"
              strokeLinecap="round"
              opacity="0.55"
            />
          </g>
        );
      case 1: // Curly cloud top
        return (
          <g fill={hair}>
            <circle cx="72" cy="64" r="17" />
            <circle cx="92" cy="54" r="19" />
            <circle cx="114" cy="56" r="18" />
            <circle cx="131" cy="68" r="16" />
            <circle cx="62" cy="80" r="13" />
            <circle cx="138" cy="82" r="13" />
          </g>
        );
      case 2: // High bun front swoop
        return (
          <path
            d="M 58 96 C 58 64 78 52 100 52 C 122 52 142 64 142 96 C 134 78 122 72 102 74 C 84 74 68 82 58 96 Z"
            fill={hair}
          />
        );
      case 3: // Crisp side part
        return (
          <g>
            <path
              d="M 57 94 C 56 60 80 48 106 49 C 132 50 144 68 143 94 C 136 74 118 70 84 74 C 72 76 64 84 57 94 Z"
              fill={hair}
            />
            <path d="M 78 56 Q 108 54 128 66" fill="none" stroke={hairHi} strokeWidth="3" strokeLinecap="round" opacity="0.5" />
          </g>
        );
      case 4: // Long parted bangs
        return (
          <path
            d="M 56 102 C 56 62 76 48 100 48 C 124 48 144 62 144 102 C 136 82 118 72 100 66 C 82 72 64 82 56 102 Z"
            fill={hair}
          />
        );
      case 5: // Twin-tail wispy bangs
        return (
          <path
            d="M 58 96 C 60 60 80 50 100 50 C 120 50 140 60 142 96 C 134 80 126 76 116 84 C 110 72 92 72 86 84 C 76 76 66 80 58 96 Z"
            fill={hair}
          />
        );
      case 6: // Clean short buzz
        return (
          <path
            d="M 61 88 C 62 60 80 54 100 54 C 120 54 138 60 139 88 C 132 72 116 68 100 68 C 84 68 68 72 61 88 Z"
            fill={hair}
          />
        );
      case 7: // Modern swept undercut
        return (
          <g>
            <path
              d="M 60 90 C 58 58 76 44 110 46 C 136 48 146 64 140 90 C 132 72 114 66 94 72 C 78 76 68 82 60 90 Z"
              fill={hair}
            />
            <path d="M 80 54 L 122 58" stroke={hairHi} strokeWidth="3" strokeLinecap="round" opacity="0.5" />
          </g>
        );
      case 8: // Anime spiky crown
        return (
          <path
            d="M 56 96 L 52 72 L 68 64 L 74 44 L 94 54 L 106 38 L 120 54 L 138 48 L 146 74 L 142 96 C 134 78 122 74 112 82 L 100 72 L 88 82 C 78 74 66 78 56 96 Z"
            fill={hair}
          />
        );
      default: // 9: Sleek bob fringe
        return (
          <path
            d="M 56 98 C 56 62 76 50 100 50 C 124 50 144 62 144 98 L 136 80 L 64 80 Z"
            fill={hair}
          />
        );
    }
  };

  const renderEyesAndMouth = () => {
    const exp = config.expression;
    const eyeCol = config.eyeColor;

    // Brows
    const renderBrows = () => {
      if (exp === 6 || exp === 11) {
        // Stern / confident
        return (
          <g stroke={hair} strokeWidth="3.6" strokeLinecap="round" fill="none">
            <path d="M 73 84 L 89 87" />
            <path d="M 127 84 L 111 87" />
          </g>
        );
      }
      if (exp === 5 || exp === 10) {
        // Worried
        return (
          <g stroke={hair} strokeWidth="3.2" strokeLinecap="round" fill="none">
            <path d="M 73 88 Q 81 83 89 82" />
            <path d="M 127 88 Q 119 83 111 82" />
          </g>
        );
      }
      if (exp === 4) {
        // Surprised raised
        return (
          <g stroke={hair} strokeWidth="3.2" strokeLinecap="round" fill="none">
            <path d="M 74 80 Q 82 75 90 80" />
            <path d="M 110 80 Q 118 75 126 80" />
          </g>
        );
      }
      return (
        <g stroke={hair} strokeWidth="3.3" strokeLinecap="round" fill="none">
          <path d="M 74 84 Q 82 80 90 84" />
          <path d="M 110 84 Q 118 80 126 84" />
        </g>
      );
    };

    const standardEye = (cx: number, cy: number, r = 7.4) => (
      <g>
        <circle cx={cx} cy={cy} r={r + 2} fill="#FFFFFF" />
        <circle cx={cx} cy={cy} r={r} fill={eyeCol} />
        <circle cx={cx - 2.3} cy={cy - 2.4} r={2.4} fill="#FFFFFF" />
        <circle cx={cx + 2.2} cy={cy + 2.2} r={1.1} fill="#FFFFFF" opacity="0.7" />
        {isFemale && (
          <path
            d={`M ${cx - r - 2} ${cy - 3} Q ${cx} ${cy - r - 4} ${cx + r + 2} ${cy - 3}`}
            fill="none"
            stroke="#1F1C20"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        )}
      </g>
    );

    const renderEyes = () => {
      if (exp === 3) {
        // Laughing happy closed arcs
        return (
          <g stroke="#221D20" strokeWidth="3.6" strokeLinecap="round" fill="none">
            <path d="M 74 100 Q 82 91 90 100" />
            <path d="M 110 100 Q 118 91 126 100" />
          </g>
        );
      }
      if (exp === 2) {
        // Wink
        return (
          <g>
            {standardEye(82, 99)}
            <path
              d="M 110 100 Q 118 92 126 100"
              stroke="#221D20"
              strokeWidth="3.6"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        );
      }
      if (exp === 4) {
        // Wide surprised
        return (
          <g>
            {standardEye(82, 99, 8.2)}
            {standardEye(118, 99, 8.2)}
          </g>
        );
      }
      return (
        <g>
          {standardEye(82, 99)}
          {standardEye(118, 99)}
        </g>
      );
    };

    const renderMouth = () => {
      switch (exp) {
        case 1: // Bright open grin
        case 3: // Laughing grin
          return (
            <g>
              <path d="M 89 116 Q 100 130 111 116 Z" fill="#6E222B" />
              <path d="M 91 117 Q 100 120 109 117" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" />
            </g>
          );
        case 4: // Surprised O
          return <ellipse cx="100" cy="121" rx="5.5" ry="6.5" fill="#6E222B" />;
        case 5: // Worried
          return (
            <path d="M 92 123 Q 100 117 108 123" fill="none" stroke="#3D2227" strokeWidth="3" strokeLinecap="round" />
          );
        case 6: // Stern flat
          return (
            <path d="M 92 120 L 108 120" fill="none" stroke="#3D2227" strokeWidth="3" strokeLinecap="round" />
          );
        case 7: // Smirk
        case 11: // Confident smirk
          return (
            <path d="M 92 120 Q 102 124 110 116" fill="none" stroke="#3D2227" strokeWidth="3.2" strokeLinecap="round" />
          );
        case 8: // Whistle / kiss
          return <circle cx="100" cy="120" r="3.5" fill="#C94B5C" />;
        case 9: // Playful tongue out
          return (
            <g>
              <path d="M 90 117 Q 100 125 110 117" fill="none" stroke="#3D2227" strokeWidth="3" strokeLinecap="round" />
              <path d="M 95 120 C 95 129 105 129 105 120 Z" fill="#F06B78" />
            </g>
          );
        case 10: // Nervous wobbly
          return (
            <g>
              <path d="M 91 121 Q 96 118 100 121 Q 104 124 109 121" fill="none" stroke="#3D2227" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M 131 82 C 134 89 135 94 131 95 C 127 94 128 89 131 82 Z" fill="#60A5FA" />
            </g>
          );
        default: // 0 & 2: Warm smile
          return (
            <path d="M 91 118 Q 100 126 109 118" fill="none" stroke="#3D2227" strokeWidth="3.2" strokeLinecap="round" />
          );
      }
    };

    return (
      <g>
        {renderBrows()}
        {renderEyes()}
        {/* Rosy cheeks */}
        <ellipse cx="72" cy="110" rx="6.5" ry="3.5" fill="#F06B78" opacity="0.28" />
        <ellipse cx="128" cy="110" rx="6.5" ry="3.5" fill="#F06B78" opacity="0.28" />
        {/* Soft nose */}
        <path d="M 99 106 Q 101 110 98 111" fill="none" stroke={skinShadow} strokeWidth="2.2" strokeLinecap="round" />
        {renderMouth()}
      </g>
    );
  };

  const renderFacialHair = () => {
    switch (config.facialHair) {
      case 1: // Full trimmed beard
        return (
          <path
            d="M 65 112 C 66 135 82 145 100 145 C 118 145 134 135 135 112 C 130 122 118 128 100 128 C 82 128 70 122 65 112 Z"
            fill={hair}
            opacity="0.92"
          />
        );
      case 2: // Mustache
        return (
          <path
            d="M 86 116 Q 94 111 100 115 Q 106 111 114 116 Q 107 119 100 117 Q 93 119 86 116 Z"
            fill={hair}
          />
        );
      case 3: // Goatee
        return <path d="M 91 127 Q 100 143 109 127 Q 100 131 91 127 Z" fill={hair} />;
      case 4: // Light stubble
        return (
          <path
            d="M 67 115 C 70 134 83 142 100 142 C 117 142 130 134 133 115 C 126 126 114 132 100 132 C 86 132 74 126 67 115 Z"
            fill={hair}
            opacity="0.24"
          />
        );
      case 5: // Soul patch + stache
        return (
          <g fill={hair}>
            <path d="M 88 115 Q 100 112 112 115 Q 100 118 88 115 Z" />
            <ellipse cx="100" cy="132" rx="4" ry="5" />
          </g>
        );
      default:
        return null;
    }
  };

  const renderGlasses = () => {
    switch (config.glassesStyle) {
      case 1: // Round scholar
        return (
          <g fill="none" stroke={glassColor} strokeWidth="3">
            <circle cx="82" cy="99" r="13" fill="#FFFFFF" fillOpacity="0.14" />
            <circle cx="118" cy="99" r="13" fill="#FFFFFF" fillOpacity="0.14" />
            <path d="M 95 99 L 105 99" />
            <path d="M 63 97 L 69 99" />
            <path d="M 131 99 L 137 97" />
          </g>
        );
      case 2: // Cool dark sunglasses
        return (
          <g>
            <rect x="67" y="89" width="29" height="19" rx="6" fill={glassColor} />
            <rect x="104" y="89" width="29" height="19" rx="6" fill={glassColor} />
            <path d="M 96 95 L 104 95" stroke={glassColor} strokeWidth="3.5" />
            <path d="M 72 94 L 82 94" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.4" />
            <path d="M 109 94 L 119 94" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" opacity="0.4" />
          </g>
        );
      case 3: // Square frames
        return (
          <g fill="none" stroke={glassColor} strokeWidth="3.2">
            <rect x="68" y="88" width="27" height="21" rx="5" fill="#FFFFFF" fillOpacity="0.12" />
            <rect x="105" y="88" width="27" height="21" rx="5" fill="#FFFFFF" fillOpacity="0.12" />
            <path d="M 95 97 L 105 97" />
          </g>
        );
      case 4: // Stylish half-rim
        return (
          <g fill="none" stroke={glassColor} strokeWidth="3.4" strokeLinecap="round">
            <path d="M 68 91 Q 82 86 95 92" />
            <path d="M 105 92 Q 118 86 132 91" />
            <path d="M 95 96 L 105 96" strokeWidth="2.5" />
          </g>
        );
      default:
        return null;
    }
  };

  const renderHeadwear = () => {
    switch (config.headwearStyle) {
      case 1: // Academy Cap
        return (
          <g>
            <path d="M 55 74 C 58 42 142 42 145 74 Z" fill={headAcc} />
            <path d="M 52 72 Q 100 62 156 76 Q 134 84 100 78 Q 66 78 52 72 Z" fill={headAccShadow} />
            <circle cx="100" cy="48" r="4" fill={headAccShadow} />
          </g>
        );
      case 2: // Knit Pom Beanie
        return (
          <g>
            <circle cx="100" cy="36" r="10" fill={headAccShadow} />
            <path d="M 56 78 C 58 40 142 40 144 78 Z" fill={headAcc} />
            <rect x="54" y="68" width="92" height="14" rx="7" fill={headAccShadow} />
          </g>
        );
      case 3: // Grandmaster Crown
        return (
          <g>
            <path
              d="M 68 62 L 62 36 L 84 48 L 100 28 L 116 48 L 138 36 L 132 62 Z"
              fill="#F5C542"
              stroke="#B88318"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <circle cx="100" cy="48" r="4" fill={headAcc} />
            <circle cx="80" cy="52" r="3" fill={headAcc} />
            <circle cx="120" cy="52" r="3" fill={headAcc} />
          </g>
        );
      case 4: // Tactician Headband
        return (
          <g>
            <path d="M 57 76 Q 100 66 143 76 L 143 85 Q 100 75 57 85 Z" fill={headAcc} />
            <circle cx="100" cy="76" r="5" fill="#F8F4F5" />
          </g>
        );
      default:
        return null;
    }
  };

  const renderClothes = () => {
    const lx = 100 - shoulderW;
    const rx = 100 + shoulderW;

    return (
      <g>
        {/* Neck */}
        <rect x="88" y="132" width="24" height="24" rx="10" fill={skinShadow} />
        <rect x="89" y="130" width="22" height="20" rx="9" fill={skin} />

        {/* Base torso */}
        <path
          d={`M ${lx} 200 L ${lx + 6} ${shoulderY + 14} Q ${lx + 12} ${shoulderY} 84 ${shoulderY} L 116 ${shoulderY} Q ${rx - 12} ${shoulderY} ${rx - 6} ${shoulderY + 14} L ${rx} 200 Z`}
          fill={clothes}
        />

        {config.clothesStyle === 0 && (
          /* Classic Crew T-Shirt */
          <path d="M 82 144 Q 100 162 118 144" fill="none" stroke={clothesShadow} strokeWidth="5" strokeLinecap="round" />
        )}

        {config.clothesStyle === 1 && (
          /* Signature EliteChess Hoodie matching PDF */
          <g>
            <path
              d="M 74 144 Q 100 164 126 144 Q 120 156 100 158 Q 80 156 74 144 Z"
              fill={clothesShadow}
            />
            <line x1="88" y1="158" x2="88" y2="184" stroke="#FFF6F7" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="112" y1="158" x2="112" y2="184" stroke="#FFF6F7" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        )}

        {config.clothesStyle === 2 && (
          /* COTE Academy Blazer + Shirt + Tie */
          <g>
            <path d="M 84 144 L 100 176 L 116 144 Z" fill="#FFF8F8" />
            <path d="M 96 148 L 104 148 L 103 174 L 100 180 L 97 174 Z" fill="#AD303C" />
            <path d="M 78 144 L 94 178 L 84 182 L 70 154 Z" fill={clothesShadow} />
            <path d="M 122 144 L 106 178 L 116 182 L 130 154 Z" fill={clothesShadow} />
          </g>
        )}

        {config.clothesStyle === 3 && (
          /* Sleek Turtleneck */
          <g>
            <rect x="82" y="138" width="36" height="18" rx="8" fill={clothesShadow} />
            <line x1="86" y1="147" x2="114" y2="147" stroke={clothes} strokeWidth="2.4" opacity="0.6" />
          </g>
        )}
      </g>
    );
  };

  return (
    <svg
      viewBox={viewBox}
      className={className}
      aria-label="Custom player avatar"
      xmlns="http://www.w3.org/2000/svg"
    >
      {showBg && <rect x="0" y="0" width="200" height="200" fill={config.bgColor} />}
      {showHalo && <circle cx="100" cy="106" r="76" fill="#FFFFFF" opacity="0.28" />}
      {renderBackHair()}
      {renderClothes()}
      {/* Ears */}
      <circle cx="62" cy="102" r="10" fill={skin} />
      <circle cx="62" cy="102" r="5" fill={skinShadow} opacity="0.45" />
      <circle cx="138" cy="102" r="10" fill={skin} />
      <circle cx="138" cy="102" r="5" fill={skinShadow} opacity="0.45" />
      {/* Face */}
      <path d={facePath} fill={skin} />
      {renderFacialHair()}
      {renderEyesAndMouth()}
      {renderFrontHair()}
      {renderGlasses()}
      {renderHeadwear()}
    </svg>
  );
};

interface AvatarStudioProps {
  open: boolean;
  initialConfig: AvatarConfig;
  username: string;
  onClose: () => void;
  onSave: (config: AvatarConfig, nextUsername: string) => void;
}

type StudioTab =
  | 'face'
  | 'body'
  | 'eyes'
  | 'hair'
  | 'beard'
  | 'glasses'
  | 'headwear'
  | 'clothes'
  | 'bg';

const STUDIO_TABS: Array<{ id: StudioTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'face', label: 'Face', icon: Smile },
  { id: 'body', label: 'Body', icon: User },
  { id: 'eyes', label: 'Mood', icon: Eye },
  { id: 'hair', label: 'Hair', icon: Scissors },
  { id: 'beard', label: 'Beard', icon: Sparkles },
  { id: 'glasses', label: 'Glasses', icon: Glasses },
  { id: 'headwear', label: 'Hats', icon: Crown },
  { id: 'clothes', label: 'Outfit', icon: Shirt },
  { id: 'bg', label: 'Backdrop', icon: Palette },
];

const EXPRESSION_LABELS = [
  'Calm',
  'Grin',
  'Wink',
  'Laugh',
  'Surprised',
  'Worried',
  'Focused',
  'Smirk',
  'Whistle',
  'Playful',
  'Nervous',
  'Confident',
];

const HAIR_LABELS = [
  'Messy',
  'Curly',
  'High Bun',
  'Side Part',
  'Long Wave',
  'Twin Tail',
  'Buzz',
  'Undercut',
  'Spiky',
  'Sleek Bob',
];

export const AvatarStudio: React.FC<AvatarStudioProps> = ({
  open,
  initialConfig,
  username,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState<AvatarConfig>(initialConfig);
  const [draftName, setDraftName] = useState(username);
  const [tab, setTab] = useState<StudioTab>('face');

  if (!open) return null;

  const pickRandom = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

  const handleShuffle = () => {
    const gender = Math.random() > 0.5 ? 'male' : 'female';
    setDraft({
      gender,
      skinColor: pickRandom(AVATAR_SKIN_SWATCHES),
      faceShape: Math.floor(Math.random() * 5),
      bodyStyle: Math.floor(Math.random() * 5),
      eyeColor: pickRandom(AVATAR_EYE_SWATCHES),
      expression: Math.floor(Math.random() * 12),
      hairColor: pickRandom(AVATAR_HAIR_SWATCHES),
      hairStyle: Math.floor(Math.random() * 10),
      facialHair: gender === 'male' && Math.random() > 0.65 ? Math.floor(Math.random() * 5) + 1 : 0,
      glassesStyle: Math.random() > 0.65 ? Math.floor(Math.random() * 4) + 1 : 0,
      glassesColor: pickRandom(AVATAR_ACCENT_SWATCHES),
      headwearStyle: Math.random() > 0.7 ? Math.floor(Math.random() * 4) + 1 : 0,
      headwearColor: pickRandom(AVATAR_ACCENT_SWATCHES),
      clothesStyle: Math.floor(Math.random() * 4),
      clothesColor: pickRandom(AVATAR_ACCENT_SWATCHES),
      bgColor: pickRandom(AVATAR_BG_SWATCHES.slice(0, 16)),
    });
  };

  const handleSave = () => {
    const cleaned = draftName.trim().replace(/[^a-zA-Z0-9_]/g, '').slice(0, 20);
    onSave(draft, cleaned.length >= 3 ? cleaned : username);
  };

  const SwatchRow = ({
    swatches,
    value,
    onChange,
  }: {
    swatches: string[];
    value: string;
    onChange: (hex: string) => void;
  }) => (
    <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1">
      {swatches.map((hex) => {
        const active = value.toLowerCase() === hex.toLowerCase();
        return (
          <button
            key={hex}
            type="button"
            onClick={() => onChange(hex)}
            className={`w-9 h-9 rounded-full shrink-0 flex items-center justify-center transition-transform cursor-pointer border-2 ${
              active ? 'border-white scale-110 ring-2 ring-[#F06B78]' : 'border-white/20 hover:scale-105'
            }`}
            style={{ backgroundColor: hex }}
            aria-label={`Select color ${hex}`}
          >
            {active && <Check className="w-4 h-4 text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]" strokeWidth={3} />}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-sm sm:p-4">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16 }}
        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="w-full sm:max-w-md h-[100dvh] sm:h-[88vh] flex flex-col sm:rounded-3xl bg-[#0B0B0E] sm:border border-[#26252D] overflow-hidden shadow-2xl"
      >
        {/* Top Interactive Preview Stage (PDF Pages 2–18 exact layout) */}
        <div
          className="relative px-4 pt-4 pb-3 shrink-0 transition-colors duration-200 safe-pt"
          style={{ backgroundColor: draft.bgColor }}
        >
          {/* Top action row: X close left, Username pill center, tactile Save button right */}
          <div className="flex items-center justify-between gap-2 relative z-20">
            <button
              type="button"
              onClick={onClose}
              className="w-10 h-10 rounded-xl bg-white/85 hover:bg-white border border-black/10 border-b-[3px] border-b-black/20 flex items-center justify-center text-[#1F1216] cursor-pointer active:translate-y-[1px]"
              aria-label="Close avatar studio"
            >
              <X className="w-5 h-5" strokeWidth={2.8} />
            </button>

            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              maxLength={20}
              aria-label="Username"
              className="h-9 max-w-[165px] px-3 rounded-xl bg-black/20 backdrop-blur-xs border border-white/30 text-center font-display text-sm font-extrabold text-[#1E0E12] placeholder:text-[#1E0E12]/50 focus:outline-none focus:bg-white/75"
            />

            <button
              type="button"
              onClick={handleSave}
              className="btn-3d-rose px-4 h-10 rounded-xl text-sm font-extrabold cursor-pointer"
            >
              Save
            </button>
          </div>

          {/* Center live avatar preview */}
          <div className="relative h-48 flex items-end justify-center -mt-2">
            <AvatarRenderer config={draft} showHalo className="w-48 h-48 drop-shadow-[0_10px_18px_rgba(30,10,16,0.22)]" />

            {/* Bottom-left Randomize button matching PDF */}
            <button
              type="button"
              onClick={handleShuffle}
              className="absolute left-0 bottom-1 w-11 h-11 rounded-2xl bg-white/90 hover:bg-white border border-black/10 border-b-[3px] border-b-black/20 flex items-center justify-center text-[#AD303C] cursor-pointer active:translate-y-[1px] shadow-md"
              aria-label="Randomize avatar"
              title="Randomize avatar"
            >
              <Shuffle className="w-5 h-5" strokeWidth={2.5} />
            </button>

            {/* Bottom-right Gender toggle pill matching PDF Pages 2–4 */}
            <div className="absolute right-0 bottom-1 flex items-center p-1 rounded-2xl bg-white/85 border border-black/10 shadow-md">
              <button
                type="button"
                onClick={() => setDraft((d) => ({ ...d, gender: 'female', facialHair: 0 }))}
                className={`w-9 h-8 rounded-xl text-base font-black flex items-center justify-center transition-colors cursor-pointer ${
                  draft.gender === 'female' ? 'bg-[#E85867] text-white' : 'text-[#6A5A60]'
                }`}
                aria-label="Female style"
              >
                ♀
              </button>
              <button
                type="button"
                onClick={() => setDraft((d) => ({ ...d, gender: 'male' }))}
                className={`w-9 h-8 rounded-xl text-base font-black flex items-center justify-center transition-colors cursor-pointer ${
                  draft.gender === 'male' ? 'bg-[#3B82F6] text-white' : 'text-[#6A5A60]'
                }`}
                aria-label="Male style"
              >
                ♂
              </button>
            </div>
          </div>
        </div>

        {/* Category Icon Tab Bar matching PDF */}
        <div className="flex items-center gap-1 px-2 py-2 bg-[#131317] border-b border-[#26252D] overflow-x-auto no-scrollbar shrink-0">
          {STUDIO_TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`relative flex flex-col items-center justify-center gap-1 px-3 py-1.5 rounded-xl shrink-0 transition-colors cursor-pointer ${
                  active ? 'text-[#FF7A87] bg-[#AD303C]/16' : 'text-[#A69FA4] hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="text-[10px] font-bold">{t.label}</span>
                {active && (
                  <span className="absolute bottom-0 inset-x-2.5 h-[2.5px] rounded-full bg-[#F06B78]" />
                )}
              </button>
            );
          })}
        </div>

        {/* Option Swatches & Live Preview Grid */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 no-scrollbar safe-pb">
          {tab === 'face' && (
            <>
              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#A69FA4]">
                  Skin Tone
                </div>
                <SwatchRow
                  swatches={AVATAR_SKIN_SWATCHES}
                  value={draft.skinColor}
                  onChange={(skinColor) => setDraft((d) => ({ ...d, skinColor }))}
                />
              </div>
              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#A69FA4]">
                  Face Shape
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {['Soft', 'Oval', 'Chibi', 'Sculpted', 'Sharp'].map((label, idx) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, faceShape: idx }))}
                      className={`rounded-2xl p-2 bg-[#131317] border-2 flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                        draft.faceShape === idx ? 'border-[#F06B78] bg-[#221317]' : 'border-[#26252D]'
                      }`}
                    >
                      <AvatarRenderer config={{ ...draft, faceShape: idx }} cropMode="face" className="w-16 h-16" />
                      <span className="text-[11px] font-bold text-[#E6E0E2]">{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'body' && (
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#A69FA4]">
                Build &amp; Shoulders
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {['Slim', 'Balanced', 'Athletic', 'Tailored', 'Broad'].map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, bodyStyle: idx }))}
                    className={`rounded-2xl p-2 bg-[#131317] border-2 flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                      draft.bodyStyle === idx ? 'border-[#F06B78] bg-[#221317]' : 'border-[#26252D]'
                    }`}
                  >
                    <AvatarRenderer config={{ ...draft, bodyStyle: idx }} className="w-16 h-16" />
                    <span className="text-[11px] font-bold text-[#E6E0E2]">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === 'eyes' && (
            <>
              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#A69FA4]">
                  Eye Color
                </div>
                <SwatchRow
                  swatches={AVATAR_EYE_SWATCHES}
                  value={draft.eyeColor}
                  onChange={(eyeColor) => setDraft((d) => ({ ...d, eyeColor }))}
                />
              </div>
              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#A69FA4]">
                  Expression
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {EXPRESSION_LABELS.map((label, idx) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, expression: idx }))}
                      className={`rounded-2xl p-2 bg-[#131317] border-2 flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                        draft.expression === idx ? 'border-[#F06B78] bg-[#221317]' : 'border-[#26252D]'
                      }`}
                    >
                      <AvatarRenderer config={{ ...draft, expression: idx }} cropMode="face" className="w-16 h-16" />
                      <span className="text-[11px] font-bold text-[#E6E0E2]">{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'hair' && (
            <>
              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#A69FA4]">
                  Hair Color
                </div>
                <SwatchRow
                  swatches={AVATAR_HAIR_SWATCHES}
                  value={draft.hairColor}
                  onChange={(hairColor) => setDraft((d) => ({ ...d, hairColor }))}
                />
              </div>
              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#A69FA4]">
                  Hairstyle
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {HAIR_LABELS.map((label, idx) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, hairStyle: idx }))}
                      className={`rounded-2xl p-2 bg-[#131317] border-2 flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                        draft.hairStyle === idx ? 'border-[#F06B78] bg-[#221317]' : 'border-[#26252D]'
                      }`}
                    >
                      <AvatarRenderer config={{ ...draft, hairStyle: idx }} cropMode="face" className="w-16 h-16" />
                      <span className="text-[11px] font-bold text-[#E6E0E2]">{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'beard' && (
            <div className="space-y-2">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#A69FA4]">
                Facial Hair
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {['None', 'Full Beard', 'Mustache', 'Goatee', 'Stubble', 'Soul Patch'].map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setDraft((d) => ({ ...d, facialHair: idx }))}
                    className={`rounded-2xl p-2 bg-[#131317] border-2 flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                      draft.facialHair === idx ? 'border-[#F06B78] bg-[#221317]' : 'border-[#26252D]'
                    }`}
                  >
                    <AvatarRenderer config={{ ...draft, facialHair: idx }} cropMode="face" className="w-16 h-16" />
                    <span className="text-[11px] font-bold text-[#E6E0E2]">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === 'glasses' && (
            <>
              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#A69FA4]">
                  Frame Color
                </div>
                <SwatchRow
                  swatches={AVATAR_ACCENT_SWATCHES}
                  value={draft.glassesColor}
                  onChange={(glassesColor) => setDraft((d) => ({ ...d, glassesColor }))}
                />
              </div>
              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#A69FA4]">
                  Eyewear
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {['None', 'Scholar', 'Shades', 'Square', 'Half-Rim'].map((label, idx) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, glassesStyle: idx }))}
                      className={`rounded-2xl p-2 bg-[#131317] border-2 flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                        draft.glassesStyle === idx ? 'border-[#F06B78] bg-[#221317]' : 'border-[#26252D]'
                      }`}
                    >
                      <AvatarRenderer config={{ ...draft, glassesStyle: idx }} cropMode="face" className="w-16 h-16" />
                      <span className="text-[11px] font-bold text-[#E6E0E2]">{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'headwear' && (
            <>
              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#A69FA4]">
                  Accessory Color
                </div>
                <SwatchRow
                  swatches={AVATAR_ACCENT_SWATCHES}
                  value={draft.headwearColor}
                  onChange={(headwearColor) => setDraft((d) => ({ ...d, headwearColor }))}
                />
              </div>
              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#A69FA4]">
                  Headwear
                </div>
                <div className="grid grid-cols-3 gap-2.5">
                  {['None', 'Cap', 'Beanie', 'Crown', 'Headband'].map((label, idx) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, headwearStyle: idx }))}
                      className={`rounded-2xl p-2 bg-[#131317] border-2 flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                        draft.headwearStyle === idx ? 'border-[#F06B78] bg-[#221317]' : 'border-[#26252D]'
                      }`}
                    >
                      <AvatarRenderer config={{ ...draft, headwearStyle: idx }} cropMode="face" className="w-16 h-16" />
                      <span className="text-[11px] font-bold text-[#E6E0E2]">{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'clothes' && (
            <>
              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#A69FA4]">
                  Outfit Color
                </div>
                <SwatchRow
                  swatches={AVATAR_ACCENT_SWATCHES}
                  value={draft.clothesColor}
                  onChange={(clothesColor) => setDraft((d) => ({ ...d, clothesColor }))}
                />
              </div>
              <div className="space-y-2">
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#A69FA4]">
                  Outfit Style
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {['Classic Tee', 'Elite Hoodie', 'Academy Blazer', 'Turtleneck'].map((label, idx) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, clothesStyle: idx }))}
                      className={`rounded-2xl p-2.5 bg-[#131317] border-2 flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                        draft.clothesStyle === idx ? 'border-[#F06B78] bg-[#221317]' : 'border-[#26252D]'
                      }`}
                    >
                      <AvatarRenderer config={{ ...draft, clothesStyle: idx }} className="w-20 h-20" />
                      <span className="text-xs font-bold text-[#E6E0E2]">{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {tab === 'bg' && (
            <div className="space-y-2.5">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#A69FA4]">
                Profile Banner Backdrop (20 Colors)
              </div>
              <div className="grid grid-cols-5 gap-3">
                {AVATAR_BG_SWATCHES.map((hex) => {
                  const active = draft.bgColor.toLowerCase() === hex.toLowerCase();
                  return (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setDraft((d) => ({ ...d, bgColor: hex }))}
                      className={`aspect-square rounded-2xl border-2 flex items-center justify-center transition-transform cursor-pointer ${
                        active
                          ? 'border-white scale-105 ring-2 ring-[#F06B78]'
                          : 'border-white/15 hover:scale-105'
                      }`}
                      style={{ backgroundColor: hex }}
                      aria-label={`Select backdrop ${hex}`}
                    >
                      {active && (
                        <Check className="w-5 h-5 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.85)]" strokeWidth={3} />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
