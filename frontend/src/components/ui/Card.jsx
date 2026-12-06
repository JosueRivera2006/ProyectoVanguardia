import { cx } from "../../utils/cx";
import "./Card.css";

function Card({ title, subtitle, action, padding = "md", interactive = false, className, children, ...rest }) {
  return (
    <section
      className={cx("card", `card--pad-${padding}`, interactive && "card--interactive", className)}
      {...rest}
    >
      {(title || action) && (
        <header className="card__header">
          <div>
            {title && <h3 className="card__title">{title}</h3>}
            {subtitle && <p className="card__subtitle">{subtitle}</p>}
          </div>
          {action && <div className="card__action">{action}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

export default Card;