import sanitizeHtmlLib from 'sanitize-html';

/**
 * Rich-text allowlist for the storefront (SEC-01).
 *
 * This uses sanitize-html, not DOMPurify, because it runs without a DOM.
 * Next.js renders client components on the server too, and DOMPurify needs a
 * browser DOM, so DOMPurify would either fail during server rendering or force
 * us to skip sanitizing there. This library gives the same result on the server
 * and in the browser, so hydration matches and no unsanitized HTML is rendered.
 *
 * The allowlist mirrors ecommerce-backend/config/html_sanitizer.php.
 */
const allowedTags = [
  'p', 'br', 'hr', 'strong', 'b', 'em', 'i', 'u', 's',
  'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4',
  'a', 'img', 'blockquote', 'code', 'pre',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
  'span', 'div',
];

/**
 * URL policy for rich text, identical on every surface.
 *
 * Allowed: http://, https://, mailto:, and relative paths that do not start
 * with "//" or "\". A protocol-relative URL ("//host/x") and a backslash URL
 * ("\host/x", which browsers treat as "//host/x") are refused.
 */
const SCHEME = /^[a-z][a-z0-9+.-]*:/i;
const ALLOWED_SCHEME = /^(https?|mailto):/i;

export function isAllowedUrl(value?: string | null): boolean {
  const compact = String(value ?? '').replace(/[\u0000-\u0020]+/g, '');

  if (compact === '') return false;
  if (compact.startsWith('//') || compact.startsWith('\\')) return false;

  if (!SCHEME.test(compact)) return true; // relative path or #anchor

  return ALLOWED_SCHEME.test(compact);
}

const dropUnsafeUrls = (tagName: string, attribs: Record<string, string>) => {
  const cleaned: Record<string, string> = { ...attribs };

  for (const attr of ['href', 'src']) {
    if (cleaned[attr] !== undefined && !isAllowedUrl(cleaned[attr])) {
      delete cleaned[attr];
    }
  }

  return { tagName, attribs: cleaned };
};

const transformTags = Object.fromEntries(
  allowedTags.map((tag) => [tag, dropUnsafeUrls])
);

const options: sanitizeHtmlLib.IOptions = {
  allowedTags,
  allowedAttributes: {
    a: ['href', 'title'],
    img: ['src', 'alt', 'width', 'height'],
    th: ['colspan', 'rowspan'],
    td: ['colspan', 'rowspan'],
    p: ['class'],
    span: ['class'],
    div: ['class'],
    ul: ['class'],
    ol: ['class'],
    li: ['class'],
    h1: ['class'],
    h2: ['class'],
    h3: ['class'],
    h4: ['class'],
    blockquote: ['class'],
    code: ['class'],
    pre: ['class'],
  },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowedSchemesByTag: { img: ['http', 'https'] },
  allowProtocolRelative: false,
  disallowedTagsMode: 'discard',
  transformTags,
};

export function sanitizeHtml(value?: string | null): string {
  if (typeof value !== 'string' || value === '') return '';
  return sanitizeHtmlLib(value, options);
}

/**
 * Serialize a JSON-LD object so it can never close its own <script> element.
 * JSON.stringify leaves "<" and ">" raw, so a value like "</script>" would
 * break out of the tag.
 */
export function serializeJsonLd(schema: unknown): string {
  return JSON.stringify(schema)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
}
