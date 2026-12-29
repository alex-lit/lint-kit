import assert from 'node:assert/strict';
import test from 'node:test';

import { parseSemverArguments } from './semver.js';

test('semver по умолчанию поднимает patch без dry-run', () => {
  assert.deepEqual(parseSemverArguments([]), {
    isDryRun: false,
    version: 'patch',
  });
});

test('semver разбирает версию и --dry-run', () => {
  assert.deepEqual(parseSemverArguments(['--minor']), {
    isDryRun: false,
    version: 'minor',
  });
  assert.deepEqual(parseSemverArguments(['--major', '--dry-run']), {
    isDryRun: true,
    version: 'major',
  });
});

test('semver отклоняет неизвестный аргумент', () => {
  assert.throws(() => parseSemverArguments(['--unknown']), /Использование/);
});
