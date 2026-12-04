import { cx } from "../../utils/cx";
import "./ProgressBar.css";

function ProgressBar({ value = 0, max = 100, variant = "xp", size = "md", label, showValue = false }) {
  const porcentaje = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;

  return (
    <div className="progress">
      {(label || showValue) && (
        <div className="progress__top">
          <span>{label}</span>
          {showValue && <span>{value} / {max}</span>}
        </div>
      )}
      <div
        className={cx("progress__track", `progress__track--${size}`)}
        role="progressbar"
        aria-label={label}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
      >
        <div className={cx("progress__fill", `progress__fill--${variant}`)} style={{ width: `${porcentaje}%` }} />
      </div>
    </div>
  );
}

export default ProgressBar;