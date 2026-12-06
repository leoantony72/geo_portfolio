const { existsSync, readFileSync, watchFile, writeFileSync } = require('node:fs');
const path = require('node:path');

const contentPath = path.join(__dirname, 'content.json');
const outputDirectory = path.join(__dirname, 'dist');

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => entities[character]);
}

function fillTemplate(template, values) {
  return template.replace(/{{(\w+)}}/g, (_, key) => {
    if (!Object.hasOwn(values, key)) throw new Error('Unknown template field: ' + key);
    return values[key];
  });
}

function assetUrl(image, projectId) {
  const file = image.file;
  if (typeof file !== 'string' || !/^[^/\\:]+\.(avif|gif|jpe?g|png|webp)$/i.test(file)) {
    throw new Error('Project "' + projectId + '" needs an image filename inside dist/assets.');
  }
  if (!existsSync(path.join(outputDirectory, 'assets', file))) {
    throw new Error('Image not found for "' + projectId + '": dist/assets/' + file);
  }
  return 'assets/' + encodeURIComponent(file);
}

function renderImage(image, src, loading) {
  const dimensions = Number.isInteger(image.width) && image.width > 0 &&
    Number.isInteger(image.height) && image.height > 0
    ? ' width="' + image.width + '" height="' + image.height + '"'
    : '';
  return '<img src="' + src + '" alt="' + escapeHtml(image.alt) + '"' + dimensions + ' ' + loading + '>';
}

function renderNavigation(navigation, onContact) {
  const prefix = onContact ? 'index.html' : '';
  const routes = { work: prefix + '#work', about: prefix + '#about', contact: 'contact.html' };
  return navigation.map(({ label, section }) => {
    if (!Object.hasOwn(routes, section)) throw new Error('Unknown navigation section: ' + section);
    const active = onContact && section === 'contact' ? ' aria-current="page"' : '';
    return '<a href="' + routes[section] + '"' + active + '>' + escapeHtml(label) + '</a>';
  }).join('');
}

function renderContactMethods(contact) {
  const methods = [];
  if (contact.email) {
    const email = contact.email.trim();
    if (!/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) {
      throw new Error('contact.email must be an email address or null.');
    }
    const address = encodeURIComponent(email).replace('%40', '@');
    methods.push('<li><a href="mailto:' + address + '"><span>' +
      escapeHtml(contact.emailLabel) + '</span>' + escapeHtml(email) + '</a></li>');
  }
  for (const { label, url } of contact.links) {
    let link;
    try {
      link = new URL(url);
    } catch {
      throw new Error('Contact link "' + label + '" must use a complete http or https URL.');
    }
    if (link.protocol !== 'https:' && link.protocol !== 'http:') {
      throw new Error('Contact link "' + label + '" must use http or https.');
    }
    methods.push('<li><a href="' + escapeHtml(link.href) + '">' + escapeHtml(label) + '</a></li>');
  }
  return methods.length
    ? '<ul class="contact-methods">' + methods.join('') + '</ul>'
    : '<p>' + escapeHtml(contact.emptyMessage) + '</p>';
}

function renderSite(content) {
  const { seo, identity, theme, navigation, hero, work, about, contact, footer, projects } = content;
  const labels = content.interface;
  const name = identity.name.trim();
  if (!name) throw new Error('identity.name must contain a name.');
  const [firstName, ...remainingName] = name.split(/\s+/);
  const lastName = remainingName.join(' ');
  for (const color of [theme.background, theme.accent]) {
    if (!/^#[\da-f]{6}$/i.test(color)) throw new Error('Theme colors must be six-digit hex codes.');
  }

  const categoryIds = new Set();
  for (const category of work.categories) {
    if (typeof category.id !== 'string' || !category.id.trim() ||
        category.id === 'all' || categoryIds.has(category.id)) {
      throw new Error('Use unique, non-empty category IDs. The ID "all" is reserved.');
    }
    categoryIds.add(category.id);
  }
  const projectIds = new Set();
  for (const project of projects) {
    if (typeof project.id !== 'string' || !project.id.trim() || projectIds.has(project.id)) {
      throw new Error('Use unique, non-empty project IDs.');
    }
    if (!categoryIds.has(project.category)) {
      throw new Error('Unknown category for project "' + project.id + '": ' + project.category);
    }
    projectIds.add(project.id);
  }
  if (hero.featuredProjectId != null && !projectIds.has(hero.featuredProjectId)) {
    throw new Error('hero.featuredProjectId must match a project ID or be null.');
  }

  const publicProjects = projects.filter((project) => project.visible !== false);
  const featuredProject = publicProjects.find((project) => project.id === hero.featuredProjectId);
  const cards = publicProjects.map((project) => {
    const src = assetUrl(project.image, project.id);
    return `<article class="project" data-category="${escapeHtml(project.category)}" data-description="${escapeHtml(project.description)}">
          <a href="${src}">
            <div class="project-image">${renderImage(project.image, src, 'loading="lazy"')}</div>
            <div class="project-label"><div><h3>${escapeHtml(project.title)}</h3><p>${escapeHtml(project.label)}</p></div><span class="project-open cross" aria-hidden="true"></span></div>
          </a>
        </article>`;
  });

  const featured = featuredProject ? fillTemplate(
    readFileSync(path.join(__dirname, 'featured.template.html'), 'utf8').trim(),
    {
      featuredImage: renderImage(featuredProject.image, assetUrl(featuredProject.image, featuredProject.id), 'fetchpriority="high"'),
      featuredLabel: escapeHtml(hero.featuredLabel),
      featuredTitle: escapeHtml(featuredProject.title)
    }
  ) : '';

  const publicCategories = new Set(publicProjects.map((project) => project.category));
  const categoryButtons = work.categories.filter((category) => publicCategories.has(category.id));
  const filterButtons = categoryButtons.length > 1
    ? [{ id: 'all', label: work.allLabel }, ...categoryButtons].map(({ id, label }) =>
      `<button type="button" data-filter="${escapeHtml(id)}" aria-pressed="${id === 'all'}">${escapeHtml(label)}</button>`
    ).join('\n          ')
    : '';

  const copy = {
    language: seo.language,
    background: theme.background,
    accent: theme.accent,
    seoDescription: seo.description,
    seoTitle: seo.title ?? name + ' - ' + identity.role,
    skip: labels.skip,
    homeLabel: name + ', ' + labels.home,
    brandFirst: identity.brandFirst ?? firstName.toUpperCase(),
    brandLast: identity.brandLast ?? lastName.toUpperCase(),
    navigationLabel: labels.navigation,
    role: identity.role,
    nameFirstLine: hero.nameFirstLine ?? firstName,
    nameSecondLine: hero.nameSecondLine ?? (lastName ? lastName + '.' : ''),
    heroDescription: hero.description,
    heroButton: hero.buttonLabel,
    workEyebrow: work.eyebrow,
    workHeading: work.heading,
    workAccent: work.headingAccent,
    filterLabel: labels.filters,
    singularResult: labels.singularResult,
    pluralResults: labels.pluralResults,
    aboutEyebrow: about.eyebrow,
    aboutHeading: about.heading ?? name,
    aboutAccent: about.headingAccent,
    aboutDescription: about.description,
    copyright: footer.copyright ?? '\u00a9 ' + name,
    backToTop: footer.backToTop,
    contactTitle: contact.title ?? 'Contact - ' + name,
    contactDescription: contact.description,
    contactEyebrow: contact.eyebrow,
    contactHeading: contact.heading,
    contactAccent: contact.headingAccent,
    contactDetailsHeading: contact.detailsHeading,
    contactSkip: contact.skip,
    close: labels.close,
    previous: labels.previous,
    next: labels.next
  };
  const escapedCopy = Object.fromEntries(Object.entries(copy).map(([key, value]) => [key, escapeHtml(value)]));
  const index = fillTemplate(readFileSync(path.join(__dirname, 'index.template.html'), 'utf8'), {
    ...escapedCopy, featured, filterButtons,
    navLinks: renderNavigation(navigation, false),
    projects: cards.length ? cards.join('\n        ') : '<p>' + escapeHtml(labels.emptyWork) + '</p>'
  });
  const contactPage = fillTemplate(readFileSync(path.join(__dirname, 'contact.template.html'), 'utf8'), {
    ...escapedCopy,
    navLinks: renderNavigation(navigation, true),
    contactMethods: renderContactMethods(contact)
  });
  return { index, contactPage };
}

function build() {
  const content = JSON.parse(readFileSync(contentPath, 'utf8').replace(/^\uFEFF/, ''));
  const { index, contactPage } = renderSite(content);
  writeFileSync(path.join(outputDirectory, 'index.html'), index);
  writeFileSync(path.join(outputDirectory, 'contact.html'), contactPage);
  console.log('Updated dist/index.html and dist/contact.html');
}

if (require.main === module) {
  const watching = process.argv.includes('--watch');
  const update = () => {
    try {
      build();
    } catch (error) {
      console.error('Could not build the portfolio: ' + error.message);
      if (!watching) process.exitCode = 1;
    }
  };
  update();
  if (watching) {
    console.log('Watching content.json. Refresh the browser after an update.');
    watchFile(contentPath, { interval: 350 }, update);
  }
}
module.exports = { renderSite };

