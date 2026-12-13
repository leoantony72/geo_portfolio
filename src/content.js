const imageFilename = /^[^/\\:]+\.(avif|gif|jpe?g|png|webp)$/i;
const hexColor = /^#[\da-f]{6}$/i;

export function getSiteContent(content) {
  const { identity, theme, navigation, projects, work, hero, contact } = content;
  const name = identity.name.trim();
  if (!name) throw new Error('identity.name must contain a name.');
  if (![theme.background, theme.accent].every(color => hexColor.test(color))) {
    throw new Error('Theme colors must be six-digit hex codes.');
  }
  for (const { section } of navigation) {
    if (!['work', 'about', 'contact'].includes(section)) {
      throw new Error('Unknown navigation section: ' + section);
    }
  }

  const categories = new Set(['all']);
  for (const { id } of work.categories) {
    if (typeof id !== 'string' || !id.trim() || categories.has(id)) {
      throw new Error('Category IDs must be unique and cannot use "all".');
    }
    categories.add(id);
  }
  const projectIds = new Set();
  for (const project of projects) {
    if (typeof project.id !== 'string' || !project.id.trim() || projectIds.has(project.id)) {
      throw new Error('Project IDs must be unique and non-empty.');
    }
    if (project.category === 'all' || !categories.has(project.category)) {
      throw new Error('Unknown category for "' + project.id + '": ' + project.category);
    }
    projectIds.add(project.id);
  }
  if (hero.featuredProjectId != null && !projectIds.has(hero.featuredProjectId)) {
    throw new Error('hero.featuredProjectId must match a project ID or be null.');
  }

  const publicProjects = projects.filter(project => project.visible !== false);
  for (const project of publicProjects) {
    if (typeof project.image?.file !== 'string' || !imageFilename.test(project.image.file)) {
      throw new Error('Project "' + project.id + '" needs an image filename in public/assets.');
    }
  }
  const email = contact.email ? contact.email.trim() : '';
  if (contact.email && !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) {
    throw new Error('contact.email must be an email address or null.');
  }
  const contactLinks = contact.links.map(({ label, url }) => {
    const parsed = URL.canParse(url) ? new URL(url) : null;
    if (!parsed || !['https:', 'http:'].includes(parsed.protocol)) {
      throw new Error('Contact link "' + label + '" must use a complete http or https URL.');
    }
    return { label, href: parsed.href };
  });

  const [firstName, ...rest] = name.split(/\s+/);
  const lastName = rest.join(' ');
  return {
    ...content,
    name,
    firstName,
    lastName,
    publicProjects,
    featured: publicProjects.find(project => project.id === hero.featuredProjectId),
    contactLinks,
    email
  };
}
