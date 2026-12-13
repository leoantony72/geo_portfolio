import { constants, copyFileSync, existsSync, readFileSync, renameSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createInterface } from 'node:readline';
import { getSiteContent } from '../src/content.js';

const contentFile = fileURLToPath(new URL('../content.json', import.meta.url));
const assets = fileURLToPath(new URL('../public/assets/', import.meta.url));
const input = createInterface({ input: process.stdin, output: process.stdout });
const answers = input[Symbol.asyncIterator]();

async function ask(prompt, current = '') {
  process.stdout.write(prompt + (current ? ' [' + current + ']' : '') + ': ');
  const answer = await answers.next();
  if (answer.done) throw new Error('Input ended before saving.');
  return answer.value.trim() || current;
}

function nextId(title, projects) {
  const base = title.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'project';
  let id = base;
  for (let suffix = 2; projects.some(project => project.id === id); suffix += 1) {
    id = base + '-' + suffix;
  }
  return id;
}

function prepareImage(file, id) {
  const source = resolve(file.replace(/^"(.*)"$/, '$1'));
  const extension = extname(source).toLowerCase();
  if (!['.avif', '.gif', '.jpeg', '.jpg', '.png', '.webp'].includes(extension) ||
      !existsSync(source) || !statSync(source).isFile()) {
    throw new Error('Enter the path to an existing AVIF, GIF, JPEG, PNG, or WebP image.');
  }
  if (dirname(source).toLowerCase() === resolve(assets).toLowerCase()) {
    return { filename: basename(source) };
  }

  let filename = id + extension;
  for (let suffix = 2; existsSync(resolve(assets, filename)); suffix += 1) {
    filename = id + '-' + suffix + extension;
  }
  return { filename, source };
}

async function editProjects() {
  const original = readFileSync(contentFile, 'utf8');
  const data = JSON.parse(original.replace(/^\uFEFF/u, ''));
  const mode = (await ask('Add or edit a project', 'add')).toLowerCase();
  if (!['add', 'edit'].includes(mode)) throw new Error('Choose add or edit.');

  let existing;
  if (mode === 'edit') {
    for (const project of data.projects) console.log(project.id + '  ' + project.title);
    const id = await ask('Project ID');
    existing = data.projects.find(project => project.id === id);
    if (!existing) throw new Error('No project matches "' + id + '".');
  }

  const title = await ask('Title', existing?.title);
  if (!title) throw new Error('A title is required.');
  const id = existing?.id ?? nextId(title, data.projects);
  const categories = data.work.categories.map(category => category.id);
  const category = await ask('Category (' + categories.join(', ') + ')', existing?.category);
  if (!categories.includes(category)) throw new Error('Choose one of the listed categories.');

  const label = await ask('Short label', existing?.label);
  const description = await ask('Description', existing?.description);
  const file = await ask(existing ? 'New image path, or Enter to keep the current image' : 'Image path');
  if (!file && !existing) throw new Error('An image is required.');
  const replacement = file ? prepareImage(file, id) : null;
  const alt = await ask('Image alt text', existing?.image.alt);
  if (!alt) throw new Error('Image alt text is required.');
  const visibility = (await ask('Show in gallery? y/n', existing?.visible === false ? 'n' : 'y')).toLowerCase();
  if (!['y', 'n'].includes(visibility)) throw new Error('Choose y or n.');

  const project = {
    ...existing,
    id,
    title,
    category,
    label,
    description,
    image: replacement ? { file: replacement.filename, alt } : { ...existing.image, alt },
    visible: visibility === 'y'
  };
  if (existing) data.projects[data.projects.indexOf(existing)] = project;
  else data.projects.push(project);
  getSiteContent(data);

  if ((await ask('Save "' + title + '"? y/n', 'y')).toLowerCase() !== 'y') return;
  if (readFileSync(contentFile, 'utf8') !== original) throw new Error('content.json changed during editing. Run the command again.');
  const pending = contentFile + '.' + process.pid + '.tmp';
  let copied;
  try {
    writeFileSync(pending, JSON.stringify(data, null, 2) + '\n', { flag: 'wx' });
    if (replacement?.source) {
      const destination = resolve(assets, replacement.filename);
      copyFileSync(replacement.source, destination, constants.COPYFILE_EXCL);
      copied = destination;
    }
    renameSync(pending, contentFile);
  } catch (error) {
    if (existsSync(pending)) unlinkSync(pending);
    if (copied) unlinkSync(copied);
    throw error;
  }
  console.log('Saved ' + id + ' to content.json.');
}

try {
  await editProjects();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  input.close();
}
