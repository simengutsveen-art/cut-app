import { describe, expect, it } from 'vitest';
import { httpsUrl } from '../../src/lib/util';

describe('httpsUrl', () => {
  it('godtar https-lenker', () => {
    expect(httpsUrl('https://github.com/yuhonas/free-exercise-db')).toBe(
      'https://github.com/yuhonas/free-exercise-db',
    );
  });

  it('avviser javascript:, data:, http: og tull', () => {
    expect(httpsUrl('javascript:alert(1)')).toBeNull();
    expect(httpsUrl(' JavaScript:alert(1)')).toBeNull();
    expect(httpsUrl('data:text/html,<script>alert(1)</script>')).toBeNull();
    expect(httpsUrl('http://example.com')).toBeNull();
    expect(httpsUrl('ikke en lenke')).toBeNull();
    expect(httpsUrl('')).toBeNull();
  });
});
