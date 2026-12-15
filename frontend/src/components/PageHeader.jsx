function PageHeader({ title, description, actions }) {
  return (
    <div className="page-heading-row">
      <div>
        <h2 className="page-title">{title}</h2>
        {description && <p className="page-description">{description}</p>}
      </div>
      {actions && <div className="page-heading-actions">{actions}</div>}
    </div>
  )
}

export default PageHeader