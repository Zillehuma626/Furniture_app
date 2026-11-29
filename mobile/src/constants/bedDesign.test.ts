import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

/**
 * bedDesign.ts cannot be imported here: it calls require() on .jpeg assets,
 * which only Metro can resolve. So this reads it as text and checks the two
 * mistakes that actually shipped in the Flutter version.
 *
 * Metro already fails the bundle on a missing asset, but it does so at build
 * time with a stack trace; these run in a second and say exactly what is
 * wrong.
 */

const here = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(resolve(here, 'bedDesign.ts'), 'utf8');

describe('bedDesign swatches', () => {
  const swatches = [...source.matchAll(/swatch:\s*'([^']*)'/g)].map((match) => match[1]);

  it('defines a swatch for every colour', () => {
    // 19 colours, as in the Flutter list.
    assert.equal(swatches.length, 19);
  });

  it('uses opaque 6-digit hex only', () => {
    // Flutter had Camel as Color(0x00c19a6b): a 00 alpha channel, so the
    // swatch rendered fully transparent. An 8-digit or 3-digit value here
    // would be just as silently wrong.
    for (const swatch of swatches) {
      assert.match(
        swatch,
        /^#[0-9A-Fa-f]{6}$/,
        `${swatch} is not an opaque 6-digit hex colour`,
      );
    }
  });

  it('has no duplicate swatches', () => {
    assert.equal(new Set(swatches).size, swatches.length);
  });
});

describe('bedDesign assets', () => {
  const assetPaths = [...source.matchAll(/require\('([^']*)'\)/g)].map((match) => match[1]);

  it('references assets at all', () => {
    assert.ok(assetPaths.length > 0, 'expected require() calls for preview images');
  });

  it('points every require at a file that exists', () => {
    for (const assetPath of assetPaths) {
      const absolute = resolve(here, assetPath);
      assert.ok(existsSync(absolute), `missing asset: ${assetPath}`);
    }
  });
});

describe('bedDesign options', () => {
  const values = [...source.matchAll(/value:\s*'([^']*)'/g)].map((match) => match[1]);

  it('lists every option exactly once', () => {
    // 2 bases + 8 headboards + 5 sizes + 6 fabrics + 19 colours.
    assert.equal(values.length, 40);
    assert.equal(new Set(values).size, values.length);
  });

  it('spells the fabric consistently with its asset', () => {
    // The Flutter fabric list offered "Chenielle" while the preview switch
    // matched "Chenille", so that option silently had no preview.
    assert.ok(values.includes('Chenielle'), 'expected the Chenielle fabric');
    assert.ok(
      source.includes('chenielle.jpeg'),
      'expected Chenielle to point at chenielle.jpeg',
    );
    assert.ok(
      !values.includes('Chenille'),
      'two spellings of Chenielle would reintroduce the Flutter mismatch',
    );
  });
});
