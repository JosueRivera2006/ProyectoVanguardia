import { cx } from "../../utils/cx";
import { obtenerIniciales } from "../../utils/formato";
import "./Avatar.css";

function Avatar({ nombre = "", size = "md", className }) {
  return (
    <span className={cx("avatar", `avatar--${size}`, className)} aria-hidden="true">
      {obtenerIniciales(nombre)}
    </span>
  );
}

export default Avatar;