# OpportunityCard

Source for https://daaronr.github.io/opportunitycard/, the project page for David
Reinstein's OpportunityCard proposal (voluntary, income-verified discounts). It links the
2015 Essex discussion paper, the shorter versions, The Conversation article, outside
discussion, and the 2026 reassessment.

- `index.html` is the whole site (static, no build). GitHub Pages publishes it from `main`.
- Comments come in through Hypothes.is (embedded on the page).
- The 2026 reassessment is a separate Netlify site, https://opportunitycard-ten-years-on.netlify.app.
  Its versioned source, including the interactive dashboard, is now `research-note/`.
  The earlier private project-archive deployment folder is retained as a historical snapshot.
- Only public material goes here. The private archive holds unpublished drafts and named
  correspondence that must not be linked or quoted.

To add a new post or outside discussion, add an `<li>` to the relevant timeline in
`index.html` and push.

## Interactive model and research site

The dashboard is live at https://opportunitycard-ten-years-on.netlify.app/model/.
Edit `research-note/model/index.html`; it contains the engine, interface and styles
and runs without a backend or external assets. The research note and technical
appendix in `research-note/` link to it; the root `index.html` remains the papers
and posts hub on GitHub Pages. `research-note/model/README.md` explains the model,
limits and verification. No private correspondence or unpublished archive is
part of this source tree.

Run `node tests/model.test.cjs` after changing the model. Check the interface in a
browser, including scenario links, presets, exports, narrow layouts and numeric
chart geometry. Publish from a clean export of pulled, pushed `main` by running
Netlify CLI **inside the exported `research-note/` directory**:

```bash
netlify deploy --prod --no-build --dir . --site 539aa062-9eed-4431-9939-14ceb0e89f91
```

Confirm that the site name is `opportunitycard-ten-years-on` before deployment.
Read back `/model/`, `/technical/`, the root page and the published deployment ID.
Pushing main also updates the GitHub Pages hub. The dashboard specification and
source migration were implemented with Codex on October 28, 2026; continue here,
rather than deploying the older archive snapshot. The public projects listing
is maintained separately in `claude_code_misc_work/projects_hub/projects.json`.
