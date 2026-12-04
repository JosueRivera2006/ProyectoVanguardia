import { cx } from "../../utils/cx";
import "./Badge.css";

function Badge({ variant = "neutral", size = "md", dot = false, children }) {
  return (
    <span className={cx("badge", `badge--${variant}`, `badge--${size}`)}>
      {dot && <span className="badge__dot" aria-hidden="true" />}
      {children}
    </span>
  );
}

export default Badge;