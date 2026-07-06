// Logo mark reproduced from the delivered flash-cash-logo lockup (gold coin
// with lightning-bolt notch on a navy rounded-square plate).
export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 90 90" aria-hidden focusable="false">
      <defs>
        <linearGradient id="fcGoldMark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F3D27A" />
          <stop offset="0.5" stopColor="#D4A537" />
          <stop offset="1" stopColor="#9C6B1F" />
        </linearGradient>
      </defs>
      <g transform="translate(-73.574,-73.574)">
        <path
          fill="#0B1220"
          d="M 93.289062 73.949219 L 143.863281 73.949219 C 154.542969 73.949219 163.199219 82.609375 163.199219 93.289062 L 163.199219 143.863281 C 163.199219 154.542969 154.542969 163.199219 143.863281 163.199219 L 93.289062 163.199219 C 82.609375 163.199219 73.949219 154.542969 73.949219 143.863281 L 73.949219 93.289062 C 73.949219 82.609375 82.609375 73.949219 93.289062 73.949219 Z"
        />
        <path
          fill="url(#fcGoldMark)"
          fillRule="evenodd"
          d="M 134.042969 93.816406 C 123.476562 87.21875 109.882812 88.050781 100.203125 95.890625 C 90.519531 103.734375 86.882812 116.855469 91.144531 128.5625 C 95.40625 140.269531 106.628906 147.980469 119.085938 147.765625 C 131.542969 147.546875 142.492188 139.445312 146.339844 127.597656 L 146.890625 125.902344 L 145.4375 124.875 L 129.054688 113.296875 L 129.996094 115.882812 L 135.101562 96.484375 L 135.550781 94.761719 Z M 131.480469 97.917969 L 130.425781 95.253906 L 125.320312 114.652344 L 124.894531 116.273438 L 126.265625 117.242188 L 142.644531 128.824219 L 141.742188 126.101562 C 138.53125 135.988281 129.398438 142.75 119.003906 142.929688 C 108.609375 143.113281 99.246094 136.679688 95.6875 126.910156 C 92.132812 117.140625 95.167969 106.191406 103.246094 99.648438 C 111.324219 93.105469 122.664062 92.410156 131.480469 97.917969 Z"
        />
        <path
          fill="url(#fcGoldMark)"
          d="M 120.25 118.574219 C 120.25 119.5 119.5 120.25 118.574219 120.25 C 117.652344 120.25 116.902344 119.5 116.902344 118.574219 C 116.902344 117.652344 117.652344 116.902344 118.574219 116.902344 C 119.5 116.902344 120.25 117.652344 120.25 118.574219 Z"
        />
      </g>
    </svg>
  );
}

export function LogoLockup({ size = 36 }: { size?: number }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark size={size} />
      <span className="leading-none">
        <span className="font-display text-xl font-bold tracking-tight">
          <span className="text-ink">Flash</span>
          <span className="bg-gold-gradient bg-clip-text text-transparent">Cash</span>
        </span>
        <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.18em] text-muted">
          Cash advances, instantly
        </span>
      </span>
    </span>
  );
}
