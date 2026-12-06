const projects = Array.from(document.querySelectorAll('.project'));
const filterGroup = document.querySelector('.filters');
const filters = Array.from(filterGroup.querySelectorAll('button'));
const filterStatus = document.querySelector('#filter-status');
const dialog = document.querySelector('.lightbox');
const dialogImage = dialog.querySelector('.dialog-image');
const dialogTitle = dialog.querySelector('#project-title');
const dialogCategory = dialog.querySelector('#project-category');
const dialogDescription = dialog.querySelector('#project-description');
const steps = Array.from(dialog.querySelectorAll('[data-step]'));
let visibleProjects = projects;
let activeProject = 0;
let opener;

filterGroup.hidden = filters.length === 0;
filterGroup.addEventListener('click', (event) => {
  const selected = event.target.closest('[data-filter]');
  if (!selected) return;

  filters.forEach((filter) => filter.setAttribute('aria-pressed', String(filter === selected)));
  const category = selected.dataset.filter;
  visibleProjects = projects.filter((project) => {
    const matches = category === 'all' || project.dataset.category === category;
    project.hidden = !matches;
    return matches;
  });
  const count = visibleProjects.length;
  filterStatus.textContent = count === 1
    ? filterStatus.dataset.singular
    : filterStatus.dataset.plural.replaceAll('{count}', String(count));
});

function renderProject(index) {
  activeProject = index;
  const project = visibleProjects[index];
  const image = project.querySelector('img');
  dialogImage.src = image.src;
  dialogImage.alt = image.alt;
  dialogTitle.textContent = project.querySelector('h3').textContent;
  dialogCategory.textContent = project.querySelector('.project-label p').textContent;
  dialogDescription.textContent = project.dataset.description;
  steps.forEach((button) => { button.disabled = visibleProjects.length < 2; });
}

function stepProject(step) {
  const count = visibleProjects.length;
  if (count < 2) return;
  renderProject((activeProject + step + count) % count);
}

if (typeof dialog.showModal === 'function') {
  document.querySelector('.work-grid').addEventListener('click', (event) => {
    const link = event.target.closest('.project a');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    event.preventDefault();
    opener = link;
    renderProject(visibleProjects.indexOf(link.closest('.project')));
    dialog.showModal();
  });
  dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => opener?.focus());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  steps.forEach((button) => {
    button.addEventListener('click', () => stepProject(Number(button.dataset.step)));
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      stepProject(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
}

