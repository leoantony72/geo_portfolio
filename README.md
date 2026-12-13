# Geo Antony portfolio

A React and Vite portfolio with a project gallery, artwork viewer, and a Contact section.

## Run locally

Use Node.js 20.19+ or 22.12+ and run these commands from the folder containing `package.json`:

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Use the Contact link to jump to the form below About.

Run `npm run build` to create the production site in `dist`, then `npm run preview` to check that build locally.

## Edit the site

Edit `content.json`. Vite picks up changes while the development server is running. Build again to publish the updated content.

| Section | What to edit |
| --- | --- |
| `identity` | Name and role. The navigation brand, hero name, About heading, and copyright derive from the name when their overrides are set to `null`. |
| `seo` | Browser title, search description, and page language. |
| `theme` | Background and accent as six-digit hex colors. |
| `navigation` | Menu labels and order. Links can point to `work`, `about`, or `contact`. |
| `hero` | Headline overrides, description, button label, and featured project. Use a project ID or `null` to hide the featured area. |
| `work` | Gallery headings and category labels. Category array order controls the filter order. |
| `projects` | Titles, categories, descriptions, images, visibility, and order. |
| `contact` | Contact copy, email, and optional profile links. Each profile link has a `label` and `url`. |
| `about`, `footer`, `interface` | About section, footer, gallery controls, and accessibility labels. Keep `{count}` in the plural results message for the current count. |

To add a project, copy an object in `projects` and give it a unique `id`. Use a `category` from `work.categories` and place the image in `public/assets`. Set `image.file` to the filename and add descriptive `alt` text. Move project objects within the array to reorder the gallery. Set `visible` to `false` to hide a project from both the gallery and featured area.

## Deploy on Vercel

Push the source to GitHub and import the repository into Vercel. Set the project root to the folder containing `package.json` and `vercel.json`. The included configuration selects Vite, runs `npm run build`, and publishes `dist`. The Contact section is at `/#contact`.

Commit the source files, `public/assets`, and `package-lock.json`. Git ignores the generated `dist` directory. Push later changes to `content.json` to rebuild the deployed site.

## Send contact messages

The Contact form opens a draft in Gmail with the recipient, subject, and message filled in. The visitor signs in to Gmail if needed, then clicks Send. The recipient and Discord username are configured under `contact` in `content.json`. The site needs no email service, API keys, or server function.

## Choose a project editing workflow

- **Local guided editor**. Run `npm run projects` and choose `add` or `edit`. The prompts cover the title, category, label, description, artwork, alt text, and visibility. Paste an image path to have the editor copy the file into `public/assets`. Press Enter to keep an existing value. Review, commit, and push the changes to publish them.
- **GitHub web editor**. For quick text edits, open `content.json` on GitHub and edit the existing project in the browser. For new projects, upload the artwork into `public/assets` and add an entry to `projects`.
- **Git-backed CMS**. An authenticated tool such as Decap CMS can offer browser forms and image uploads while committing changes back to Git. It adds authentication setup and is an option if several people update the portfolio or if edits happen mainly on a phone.
