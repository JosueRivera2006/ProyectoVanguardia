import "./PageHeader.css";

function PageHeader({ titulo, descripcion, acciones }) {
  return (
    <div className="page-header">
      <div>
        <h1>{titulo}</h1>
        {descripcion && <p className="page-header__desc">{descripcion}</p>}
      </div>
      {acciones && <div className="page-header__actions">{acciones}</div>}
    </div>
  );
}

export default PageHeader;