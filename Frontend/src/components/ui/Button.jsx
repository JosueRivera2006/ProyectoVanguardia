import { cx } from "../../utils/cx";
import "./Button.css";

function Button({
  variant = "primary",
  size = "md",
  icon,
  fullWidth = false,
  type = "button",
  className,
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      className={cx("btn", `btn--${variant}`, `btn--${size}`, fullWidth && "btn--full", className)}
      {...rest}
    >
      {icon && <span className="btn__icon" aria-hidden="true">{icon}</span>}
      {children}
    </button>
  );
}

export default Button;