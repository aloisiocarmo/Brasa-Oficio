interface SignatureMarkProps {
  className?: string;
  strokeColor?: string;
}

export function SignatureMark({
  className = 'h-12 w-48',
  strokeColor = '#1C1917',
}: SignatureMarkProps) {
  return (
    <svg
      viewBox="0 0 240 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Assinatura editorial de Henrique Albuquerque"
      role="img"
    >
      <path
        d="M14 48C21 30 27 12 31 10C32 18 28 34 26 45C31 35 42 23 48 25C51 26 47 39 45 45C50 40 58 31 64 32C67 33 65 40 68 41C72 42 78 33 83 34C87 35 84 42 89 42C94 42 101 29 107 26C106 34 103 41 107 42C113 43 121 32 126 33C130 34 127 42 132 42C138 42 146 21 153 16C152 28 148 39 149 44C152 40 160 32 165 34C169 36 167 42 173 42C180 42 187 33 194 34C198 35 196 42 204 41C212 40 220 35 228 34"
        stroke={strokeColor}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22 33C36 30 56 29 74 28"
        stroke={strokeColor}
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.72"
      />
      <path
        d="M96 51C124 46 164 44 218 47"
        stroke={strokeColor}
        strokeWidth="1.0"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  );
}
