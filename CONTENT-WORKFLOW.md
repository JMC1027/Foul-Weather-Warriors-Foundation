# Updating the FWWF homepage

Open `content-editor.html` on the deploy preview to open the draft editor. It has no sign-in, remote save, or production permissions. For a photo, choose a cleared file, write descriptive alt text, and add it. Download each new WebP and the JSON before closing the editor. Existing items can be reordered or removed from a draft without deleting their files.

For a featured shirt, use a current product URL and its image from the FWWF Shopify storefront. Publishing a Shopify product is separate from featuring an existing listing on this site. The Shop Apparel link continues to point at the full catalog regardless of which products are featured.

For a maintainer or ATLAS:
1. Confirm the FWWF site and target branch. Accept `homepage-content.json` and the named photo files as one draft change. Never fetch secrets from this repository or put Shopify credentials in the site.
2. Preserve unrelated work. Validate the data with the shared homepage validator, verify photo files and URLs, and put new image files next to `index.html` with their manifest names.
3. Submit to a review branch and check the deploy preview. Wait for explicit permission before merging to production. Leave historic photo assets alone unless their removal is specifically requested.
4. ATLAS needs its own scoped GitHub access and a tested draft/preview workflow before it can perform step 3 directly. Shopify draft creation is a separate authenticated integration; do not add production publishing permission to the website editor.
