import MarkdownIt from "markdown-it";
import { locationUrl } from "./links";

const md = new MarkdownIt({ html: false, linkify: false, breaks: false });

const INTERNAL_LINK = /^\/\?locationIds=([\d,]+)/;

md.renderer.rules.link_open = (tokens, idx, options, _env, self) => {
  const token = tokens[idx];
  const internal = INTERNAL_LINK.exec(token.attrGet("href") ?? "");
  if (internal) {
    token.attrSet("href", locationUrl(internal[1]));
    token.attrSet("data-location-ids", internal[1]);
  } else {
    token.attrSet("target", "_blank");
    token.attrSet("rel", "noopener");
  }
  return self.renderToken(tokens, idx, options);
};

export function renderMarkdown(source: string | null | undefined): string {
  return source ? md.render(source) : "";
}

export function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
