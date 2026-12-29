import assert from 'node:assert/strict';
import test from 'node:test';

import { parseReleaseArguments } from './release.js';

test('release по умолчанию поднимает patch без dry-run', () => {
  assert.deepEqual(parseReleaseArguments([]), {
    isDryRun: false,
    version: 'patch',
  });
});

test('release разбирает версию и --dry-run', () => {
  assert.deepEqual(parseReleaseArguments(['minor']), {
    isDryRun: false,
    version: 'minor',
  });
  assert.deepEqual(parseReleaseArguments(['major', '--dry-run']), {
    isDryRun: true,
    version: 'major',
  });
});

test('release отклоняет неизвестный аргумент', () => {
  assert.throws(() => parseReleaseArguments(['--unknown']), /Использование/);
});
