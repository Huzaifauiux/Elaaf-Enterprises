# Elaaf Enterprises

    npm install
    npm run dev

Company details and repeated text: `src/data/site.ts`.

## Publish on GitHub Pages
1. Put these files in a new repository, on the `main` branch (include the `.github` folder).
2. Repository Settings > Pages > Source: **GitHub Actions**.
3. Push. The site builds and publishes itself.

Check the new site before pointing elaafent.com at it (Settings > Pages > Custom domain, then your DNS).

## Photos
The 3D product ring uses `public/media/ring-v2`. The 3D gloves need the original
`public/media/catalog/3d-v4` photos and stay hidden without them.

## Catalogues
1. Put your PDFs in the `catalogues` folder. The file name becomes the title.
2. Add each title and its password to `catalogues/passwords.json`, then run `npm run catalogues`. Keep every PDF in the folder, without its own password.
3. Commit and push. Never commit the `catalogues` folder itself (it is already ignored).

## Email forms
The contact, quote and design forms send to `info@elaafent.com` through FormSubmit.
After publishing, submit one test form and click the activation link sent to that inbox.
The address comes from `email` in `src/data/site.ts`; a new address needs activating again.

## Social links
Set the Instagram, Facebook and LinkedIn page links under `social` in `src/data/site.ts`.
