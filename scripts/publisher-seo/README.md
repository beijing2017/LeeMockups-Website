# Publisher isolation

This patch targets the separate Publisher checkout, including its local, uncommitted static publishing workflow. It is not part of the web build. Review against the latest Publisher files, run git apply --check in a separate copy and test there. Do not replace the working directory or copy product data. No deployment or sync action is needed to run the tests.

- Adds static-seo.mjs and static-seo.test.mjs and changes ui.html, registry.mjs, server.mjs and static-assets.mjs under publisher/.
- Run node --test publisher/static-seo.test.mjs publisher/static-assets.test.mjs publisher/publication-plan.test.mjs.
- New publications require confirmation bound to the SKU, frame and uploaded asset version. The existing static status action handles the write. An unchanged published version without SEO remains readable. Unpublish needs no copy.
- Keep STATIC_MOCKUPS_SITE_READY and all existing environment settings unchanged. A release should first ship the compatible site. A rollback can remove the UI patch without rewriting any registry data.
