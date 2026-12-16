Closes #{issue}.

`static/js/status-widget.js` fills in any `<span class="hc-status" data-check="..." data-key="...">` on the page. It fetches `/api/v3/checks/<uuid>/outages/` with a read-only key and shows `Down since <time>` while the newest outage has `ended === null`, otherwise `Up, last outage <duration> ago`. It adds `hc-status-up` / `hc-status-down` for styling and leaves the element empty if the request fails. No jQuery. There's a short how-to in `templates/docs/status_widget.md`, linked from the docs nav under Badges.

Reads the outage feed from #4; it can merge in either order, since the endpoint 404s until then and the widget shows nothing.

**Not run:** no browser here; the script was only syntax-checked with node.
