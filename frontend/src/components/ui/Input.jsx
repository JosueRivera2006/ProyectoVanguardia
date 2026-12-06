import { useId } from "react";
import { cx } from "../../utils/cx";
import "./Input.css";

function Input({ label, error, hint, icon, as: Tag = "input", className, id, ...rest }) {
  const idAuto = useId();
  const idCampo = id || idAuto;

  return (
    <div className={cx("field", error && "field--error", className)}>
      {label && <label htmlFor={idCampo} className="field__label">{label}</label>}
      <div className="field__control">
        {icon && <span className="field__icon" aria-hidden="true">{icon}</span>}
        <Tag
          id={idCampo}
          className={cx("field__input", icon && "field__input--icon", Tag === "textarea" && "field__input--textarea")}
          aria-invalid={Boolean(error)}
          {...rest}
        />
      </div>
      {error ? (
        <p className="field__message field__message--error">{error}</p>
      ) : hint ? (
        <p className="field__message">{hint}</p>
      ) : null}
    </div>
  );
}

export default Input;