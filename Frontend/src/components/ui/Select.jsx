import { useId } from "react";
import { cx } from "../../utils/cx";
import "./Input.css";

function Select({ label, options = [], placeholder, error, hint, className, id, ...rest }) {
  const idAuto = useId();
  const idCampo = id || idAuto;

  return (
    <div className={cx("field", error && "field--error", className)}>
      {label && <label htmlFor={idCampo} className="field__label">{label}</label>}
      <select id={idCampo} className="field__input field__select" aria-invalid={Boolean(error)} {...rest}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
      {error ? (
        <p className="field__message field__message--error">{error}</p>
      ) : hint ? (
        <p className="field__message">{hint}</p>
      ) : null}
    </div>
  );
}

export default Select;