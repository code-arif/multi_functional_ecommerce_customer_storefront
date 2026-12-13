import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeHtml, serializeJsonLd, isAllowedUrl } from './sanitize-html.ts';

test('removes script tags and event handlers', () => {
  assert.equal(sanitizeHtml('<script>alert(1)</script>'), '');
  assert.equal(sanitizeHtml('<p onclick="alert(1)">x</p>'), '<p>x</p>');
  assert.equal(sanitizeHtml('<svg onload=alert(1)></svg>'), '');
});

test('keeps benign Quill content', () => {
  const html = '<p class="ql-align-center">Centered <strong>bold</strong></p><ul class="ql-list-ordered"><li>a</li></ul>';
  assert.equal(sanitizeHtml(html), html);
});

test('rejects dangerous schemes', () => {
  assert.equal(sanitizeHtml('<a href="javascript:alert(1)">x</a>'), '<a>x</a>');
  assert.equal(sanitizeHtml('<img src="javascript:alert(1)">'), '<img />');
});

test('refuses protocol-relative and backslash URLs', () => {
  assert.equal(sanitizeHtml('<a href="//evil.test/x">l</a>'), '<a>l</a>');
  assert.equal(sanitizeHtml('<a href="\\\\evil.test/x">l</a>'), '<a>l</a>');
  assert.equal(sanitizeHtml('<img src="//evil.test/a.png">'), '<img />');
});

test('keeps allowed URL forms', () => {
  assert.equal(sanitizeHtml('<a href="/local/page">l</a>'), '<a href="/local/page">l</a>');
  assert.equal(
    sanitizeHtml('<a href="https://example.com/x">l</a>'),
    '<a href="https://example.com/x">l</a>'
  );
  assert.equal(sanitizeHtml('<a href="mailto:a@b.test">l</a>'), '<a href="mailto:a@b.test">l</a>');
});

test('url policy helper', () => {
  assert.equal(isAllowedUrl('//evil.test'), false);
  assert.equal(isAllowedUrl('\\evil.test'), false);
  assert.equal(isAllowedUrl('https://example.com'), true);
  assert.equal(isAllowedUrl('/local'), true);
  assert.equal(isAllowedUrl('images/a.png'), true);
  assert.equal(isAllowedUrl('javascript:alert(1)'), false);
  assert.equal(isAllowedUrl('data:text/html;base64,PHNjcmlwdD4='), false);
});

test('json-ld escapes script-breaking characters', () => {
  const out = serializeJsonLd({ name: '</script><script>alert(1)</script>', note: 'a & b' });

  assert.ok(!out.includes('</script>'));
  assert.ok(!out.includes('<'));
  assert.ok(!out.includes('>'));
  assert.ok(!out.includes('&'));
  assert.equal(JSON.parse(out).name, '</script><script>alert(1)</script>');
  assert.equal(JSON.parse(out).note, 'a & b');
});
