const LABELS = ['Purpose', 'About you', 'Identity', 'Bank & card'];

export default function ProgressBar({ step, onNavigate, maxStepReached }: {
  step: number;
  maxStepReached: number;
  onNavigate: (n: number) => void;
}) {
  return (
    <nav aria-label="Application progress">
      <ol className="flex items-center gap-2">
        {LABELS.map((label, i) => {
          const n = i + 1;
          const done = n < step;
          const current = n === step;
          const reachable = n <= maxStepReached;
          return (
            <li key={label} className="flex flex-1 flex-col gap-1.5">
              <button
                type="button"
                disabled={!reachable}
                onClick={() => onNavigate(n)}
                aria-current={current ? 'step' : undefined}
                className={`h-1.5 w-full rounded-full transition ${
                  done || current ? 'bg-gold-gradient' : 'bg-edge'
                } ${reachable && !current ? 'cursor-pointer hover:opacity-80' : ''}`}
              >
                <span className="sr-only">Step {n}: {label}</span>
              </button>
              <span className={`text-[11px] font-medium ${current ? 'text-accent' : done ? 'text-ink' : 'text-muted'}`}>
                {label}
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
