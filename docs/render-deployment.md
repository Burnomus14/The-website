# Render deployment

This repository includes a root-level `render.yaml` Blueprint for a Node.js
Web Service named `tjg-website-web`. It runs the Next.js production server;
this app is not a static export.

## Set up the Web Service

In the Render Dashboard, create a Blueprint connected to this repository and
deploy the Blueprint from the branch you want to use. It creates a separate
Web Service with these commands:

- Build: `npm ci && npm run build`
- Start: `npm start`

The existing Static Site is not changed. Render does not allow changing a
Static Site into a Web Service, and the static publish directory error cannot
be fixed by creating a `Public` folder. Verify the new Web Service before
switching any custom domain or retiring the old Static Site.

## Service settings

- Runtime: Node.js 24 (selected by `.nvmrc`)
- Service type: Web Service (`runtime: node` in the Blueprint)

When prompted during Blueprint setup, set
`NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` to the Cloudinary cloud name used for
uploaded public images. The Cloudinary API key and secret are only needed for
uploads and must not be added to Render.

Render provides `RENDER=true` automatically. On Render, the Shop and Blog
navigation links remain visible and their pages show an under-development
message; blog content and recent posts are not fetched, and those routes are
omitted from the sitemap. Full pages remain available during local development
and on non-Render deployments.
