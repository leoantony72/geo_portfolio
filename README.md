# Geo Antony portfolio

Open `dist/index.html` in your browser. The ZIP includes the built site and its artwork.

## Edit the site

1. Edit `content.json` in a text editor.
2. With Node.js installed, run `node build.cjs` from this folder.
3. Refresh `dist/index.html`.

For repeated edits, run `node build.cjs --watch` once. Saving the JSON rebuilds the page. If the JSON has an error, the terminal reports it and the previous page remains available.

| Section | What to edit |
| --- | --- |
| `identity` | Name and role. The navigation brand, hero name, About heading, and copyright derive from the name when their overrides are set to `null`. |
| `seo` | Browser title, search description, and page language. |
| `theme` | Background and accent as six-digit hex colors. |
| `navigation` | Menu labels and order. Links can point to `work`, `about`, or `contact`. |
| `hero` | Headline overrides, description, button label, and featured project. Use a project ID or `null` to hide the featured area. |
| `work` | Gallery headings and category labels. Category array order controls the filter order. |
| `projects` | Titles, categories, descriptions, images, visibility, and order. |
| `contact` | Contact page copy, email, and profile links. Set `email` to a public email address and add optional objects with `label` and `url` to `links`. |
| `about`, `footer`, `interface` | About section, footer, gallery controls, and accessibility labels. Keep `{count}` in the plural results message for the current count. |

To add a project, copy an object in the `projects` array and give it a unique `id`. Use a `category` from `work.categories` and copy the image into `dist/assets`. Set `image.file` to its filename, add descriptive `alt` text, and set `width` and `height` to the image dimensions if known. The `label` is the text shown under the title. Rearrange project objects to change gallery order. Set `visible` to `false` to hide a project from both the gallery and the featured area.

## Git

Use the folder containing `content.json` and `vercel.json` as the repository root. Commit the content, templates, build script, and source assets in `dist`. Git ignores the generated HTML pages, local hosting settings, and environment files. After a fresh clone, run `node build.cjs` before opening the site locally.

## Deploy on Vercel

1. Push the extracted project to a Git repository. Include the artwork and static files in `dist`, along with the project files at the root.
2. Import the repository into Vercel. Select the folder containing `vercel.json` as the project root.
3. Deploy. Vercel runs `node build.cjs` and publishes `dist`. The portfolio is at `/` and Contact is at `/contact.html`.

Commit and push later edits to `content.json` to rebuild the deployed site. The email link opens the visitor's email app.

