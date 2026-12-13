import { useLayoutEffect, useRef, useState } from 'react';

export function imageUrl(image) {
  return import.meta.env.BASE_URL + 'assets/' + encodeURIComponent(image.file);
}

export function ProjectImage({ image, ...props }) {
  const hasDimensions = Number.isInteger(image.width) && image.width > 0 &&
    Number.isInteger(image.height) && image.height > 0;
  return (
    <img
      src={imageUrl(image)}
      alt={image.alt}
      width={hasDimensions ? image.width : undefined}
      height={hasDimensions ? image.height : undefined}
      {...props}
    />
  );
}

function GalleryDialog({ dialog, project, canStep, labels, onStep, onClose }) {
  function handleKey(event) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      onStep(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }

  return (
    <dialog
      ref={dialog}
      className="lightbox"
      aria-labelledby="project-title"
      onClose={onClose}
      onKeyDown={handleKey}
      onClick={event => {
        if (event.target === event.currentTarget) dialog.current.close();
      }}
    >
      {project && <>
        <div className="dialog-header">
          <p className="eyebrow">{project.label}</p>
          <button type="button" className="close-dialog" autoFocus onClick={() => dialog.current.close()}>
            {labels.close}
          </button>
        </div>
        <img className="dialog-image" src={imageUrl(project.image)} alt={project.image.alt} />
        <div className="dialog-caption">
          <div><h2 id="project-title">{project.title}</h2><p>{project.description}</p></div>
          <div className="dialog-controls">
            <button type="button" disabled={!canStep} onClick={() => onStep(-1)}>{labels.previous}</button>
            <button type="button" disabled={!canStep} onClick={() => onStep(1)}>{labels.next}</button>
          </div>
        </div>
      </>}
    </dialog>
  );
}

export function Gallery({ projects, work, labels }) {
  const [selected, setSelected] = useState(null);
  const [activeIndex, setActiveIndex] = useState(null);
  const dialog = useRef(null);
  const opener = useRef(null);
  const categoryIds = new Set(projects.map(project => project.category));
  const categories = work.categories.filter(category => categoryIds.has(category.id));
  const filters = [{ id: 'all', label: work.allLabel }, ...categories];
  const activeFilter = selected ?? 'all';
  const visible = activeFilter === 'all' ? projects : projects.filter(project => project.category === activeFilter);
  const count = visible.length;
  const activeProject = activeIndex != null ? visible[activeIndex] : null;

  useLayoutEffect(() => {
    if (activeProject && !dialog.current.open) dialog.current.showModal();
  }, [activeProject]);

  function openProject(event, index) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
        typeof dialog.current.showModal !== 'function') return;
    event.preventDefault();
    opener.current = event.currentTarget;
    setActiveIndex(index);
  }

  function closeProject() {
    setActiveIndex(null);
    opener.current?.focus();
  }

  function stepProject(step) {
    if (count > 1) setActiveIndex(index => (index + step + count) % count);
  }

  return (
    <section className="work-section shell" id="work" tabIndex={-1} aria-labelledby="work-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow"><span className="cross" aria-hidden="true" /> {work.eyebrow}</p>
          <h2 id="work-title">{work.heading}<span>{work.headingAccent}</span></h2>
        </div>
        {categories.length > 1 && (
          <div className="filters" role="group" aria-label={labels.filters}>
            {filters.map(({ id, label }) => (
              <button key={id} type="button" aria-pressed={id === activeFilter} onClick={() => setSelected(id)}>
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="visually-hidden" role="status">
        {selected && (count === 1 ? labels.singularResult : labels.pluralResults.replaceAll('{count}', String(count)))}
      </p>
      <div className="work-grid">
        {visible.map((project, index) => (
          <article key={project.id} className="project">
            <a href={imageUrl(project.image)} onClick={event => openProject(event, index)}>
              <div className="project-image"><ProjectImage image={project.image} loading="lazy" /></div>
              <div className="project-label">
                <div><h3>{project.title}</h3><p>{project.label}</p></div>
                <span className="project-open cross" aria-hidden="true" />
              </div>
            </a>
          </article>
        ))}
        {!count && <p>{labels.emptyWork}</p>}
      </div>
      <GalleryDialog
        dialog={dialog}
        project={activeProject}
        canStep={count > 1}
        labels={labels}
        onStep={stepProject}
        onClose={closeProject}
      />
    </section>
  );
}
