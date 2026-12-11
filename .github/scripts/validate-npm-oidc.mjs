import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function supportsTrustedPublishing(version) {
  if (typeof version !== 'string') {
    return false;
  }

  const match = /^(\d+)\.(\d+)\.(\d+)$/u.exec(version);
  if (!match) {
    return false;
  }

  const [, majorValue, minorValue, patchValue] = match;
  const major = Number(majorValue);
  const minor = Number(minorValue);
  const patch = Number(patchValue);
  return major > 11 || (major === 11 && (minor > 5 || (minor === 5 && patch >= 1)));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const version = process.argv[2];
  if (supportsTrustedPublishing(version)) {
    process.stdout.write(`npm ${version} supports trusted publishing.\n`);
  } else {
    process.stderr.write(`npm ${version ?? '(missing)'} is too old for trusted publishing; require npm 11.5.1 or later.\n`);
    process.exitCode = 1;
  }
}
