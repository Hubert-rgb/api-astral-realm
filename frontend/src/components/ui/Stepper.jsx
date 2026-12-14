/** Numeric "- n +" control from the "Create new galaxy" mockup. */
export default function Stepper({ value, onChange, min = 0, max = Infinity, step = 1, label }) {
  const set = (next) => onChange(Math.min(max, Math.max(min, next)));
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button
        type="button"
        className="stepper__arrow stepper__arrow--minus"
        onClick={() => set(value - step)}
        disabled={value <= min}
        aria-label="Decrease"
      >
        <span>−</span>
      </button>
      <output className="stepper__value" aria-live="polite">
        {value}
      </output>
      <button
        type="button"
        className="stepper__arrow stepper__arrow--plus"
        onClick={() => set(value + step)}
        disabled={value >= max}
        aria-label="Increase"
      >
        <span>+</span>
      </button>
    </div>
  );
}
