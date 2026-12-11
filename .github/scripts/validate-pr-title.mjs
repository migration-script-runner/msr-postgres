import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const titlePattern = /^#[1-9]\d*: [A-Z].+$/u;

export function validatePullRequestTitle(title) {
  return typeof title === 'string' && title.length <= 256 && titlePattern.test(title);
}

export function isDependabotAuthor(author) {
  return author === 'dependabot[bot]';
}

function main(env) {
  if (isDependabotAuthor(env.PR_AUTHOR)) {
    process.stdout.write('Dependabot title is exempt from the human title convention.\n');
    return 0;
  }

  if (validatePullRequestTitle(env.PR_TITLE)) {
    process.stdout.write('Pull request title follows #<issue>: <imperative title>.\n');
    return 0;
  }

  process.stderr.write('Use the title format "#<issue-number>: <Imperative title>" (maximum 256 characters).\n');
  return 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.exitCode = main(process.env);
}
