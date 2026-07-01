export default function CoffeeLogo() {
  return (
    <div style={{ width: 64, height: 64 }}>
      <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
        <path
          d="M30 40 H70 V65 C70 75 60 85 50 85 C40 85 30 75 30 65 V40 Z"
          fill="none"
          stroke="#C8860A"
          strokeWidth="3"
        />
        <path
          d="M70 45 C78 45 82 50 82 55 C82 60 78 65 70 65"
          fill="none"
          stroke="#C8860A"
          strokeWidth="3"
        />
        <path
          d="M25 85 H75"
          fill="none"
          stroke="#C8860A"
          strokeLinecap="round"
          strokeWidth="2"
        />
        <g fill="none" opacity="0.6" stroke="#F5EDD6" strokeLinecap="round" strokeWidth="2">
          <path d="M42 30 Q45 20 42 15">
            <animate
              attributeName="d"
              dur="3s"
              repeatCount="indefinite"
              values="M42 30 Q45 20 42 15; M42 30 Q39 20 42 15; M42 30 Q45 20 42 15"
            />
            <animate
              attributeName="opacity"
              dur="3s"
              repeatCount="indefinite"
              values="0;0.6;0"
            />
          </path>
          <path d="M50 32 Q53 22 50 12">
            <animate
              attributeName="d"
              begin="1s"
              dur="3s"
              repeatCount="indefinite"
              values="M50 32 Q53 22 50 12; M50 32 Q47 22 50 12; M50 32 Q53 22 50 12"
            />
            <animate
              attributeName="opacity"
              begin="1s"
              dur="3s"
              repeatCount="indefinite"
              values="0;0.8;0"
            />
          </path>
          <path d="M58 30 Q61 20 58 15">
            <animate
              attributeName="d"
              begin="0.5s"
              dur="3s"
              repeatCount="indefinite"
              values="M58 30 Q61 20 58 15; M58 30 Q55 20 58 15; M58 30 Q61 20 58 15"
            />
            <animate
              attributeName="opacity"
              begin="0.5s"
              dur="3s"
              repeatCount="indefinite"
              values="0;0.6;0"
            />
          </path>
        </g>
      </svg>
    </div>
  )
}
