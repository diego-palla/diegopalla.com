import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * MF-09 acceptance scenarios (T-028...T-032): the staging-first delivery
 * workflow pinned by ADR-006 (staging environment) and ADR-007 (staging-first
 * branch model).
 *
 * These scenarios read repository files from disk (no page is needed):
 *
 * - `.github/workflows/ci.yml` runs on push and pull_request for `master` and
 *   `staging`;
 * - `deploy-staging.yml` dispatches the staging site deploy with the
 *   `STAGING_DEPLOY_TOKEN` Actions secret after every merge into `staging`;
 * - `promote.yml` opens/merges the `staging` -> `master` pull request on
 *   confirmation (with `deploy-pages.yml` as fallback);
 * - `revert-staging.yml` reverts a merged staging pull request through a new
 *   pull request against `staging`;
 * - `deploy-pages.yml` keeps deploying production from `master` only;
 * - no workflow carries credential material, and the policy/runbook docs record
 *   the delivery model.
 *
 * The workflows and docs do not exist yet: every scenario except the
 * regression guards (production stays master-only, secret hygiene of the
 * current workflows) is expected RED until the Implementer ships MF-09. The
 * assertions pin the contract, not one exact implementation: YAML blocks are
 * matched by structure and branch lists work inline or as block sequences.
 */

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
);
const workflowsDir = path.join(repoRoot, '.github', 'workflows');

/** Reads a repository file, failing with an actionable message when missing. */
function repoFile(relativePath: string): string {
  const absolute = path.join(repoRoot, relativePath);
  expect(fs.existsSync(absolute), `${relativePath} must exist (MF-09)`).toBe(
    true,
  );
  return fs.readFileSync(absolute, 'utf8');
}

/** Reads a workflow file from `.github/workflows`. */
function workflow(name: string): string {
  return repoFile(path.join('.github', 'workflows', name));
}

/**
 * Top-level `key:` block of a YAML document, up to the next top-level key.
 * Comments and blank lines never terminate the block.
 */
function topLevelBlock(text: string, key: string): string {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((line) =>
    new RegExp(`^${key}:`).test(line),
  );
  if (start === -1) return '';
  const block = [lines[start]];
  for (const line of lines.slice(start + 1)) {
    if (line.trim() === '' || line.trim().startsWith('#')) {
      block.push(line);
      continue;
    }
    if (/^\S/.test(line)) break;
    block.push(line);
  }
  return block.join('\n');
}

/**
 * Nested `key:` block at any indentation, up to the next line at the same
 * level: `confirm:` under `workflow_dispatch.inputs`, `push:` under `on:`...
 */
function nestedBlock(text: string, key: string): string {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((line) =>
    new RegExp(`^\\s+${key}:`).test(line),
  );
  if (start === -1) return '';
  const indent = lines[start].match(/^\s*/)?.[0].length ?? 0;
  const block = [lines[start]];
  for (const line of lines.slice(start + 1)) {
    if (line.trim() === '' || line.trim().startsWith('#')) {
      block.push(line);
      continue;
    }
    const lineIndent = line.match(/^\s*/)?.[0].length ?? 0;
    if (lineIndent <= indent) break;
    block.push(line);
  }
  return block.join('\n');
}

/** Trigger block of one event (`push`, `pull_request`, ...) inside `on:`. */
function triggerBlock(text: string, event: string): string {
  return nestedBlock(topLevelBlock(text, 'on'), event);
}

/** Asserts a top-level read-only permissions block (`contents: read`). */
function expectReadOnlyPermissions(text: string, file: string): void {
  const permissions = topLevelBlock(text, 'permissions');
  expect(permissions, `${file} must declare top-level permissions`).not.toBe(
    '',
  );
  expect(permissions, `${file} needs contents: read`).toMatch(
    /contents:\s*read/,
  );
  expect(
    permissions,
    `${file} must not grant write scopes (the fine-grained token carries them)`,
  ).not.toMatch(/:\s*write/);
}

/**
 * Lines that look like a literal credential: a secret/token variable assigned
 * a long opaque value instead of a `${{ secrets.* }}` expression.
 */
function credentialFindings(text: string): string[] {
  return text
    .split(/\r?\n/)
    .filter((line) => !/\$\{\{|\$\{/.test(line))
    .filter((line) => /(token|secret|password|\bpat\b)/i.test(line))
    .filter((line) => /[:=]\s*['"]?[A-Za-z0-9_-]{20,}/.test(line));
}

test.describe('CI covers both protected branches', () => {
  test('ci.yml triggers on push and pull_request for master and staging', () => {
    const ci = workflow('ci.yml');
    for (const event of ['push', 'pull_request']) {
      const trigger = triggerBlock(ci, event);
      expect(trigger, `ci.yml must trigger on ${event}`).not.toBe('');
      for (const branch of ['master', 'staging']) {
        expect(
          trigger,
          `ci.yml ${event} must cover ${branch}`,
        ).toMatch(new RegExp(`\\b${branch}\\b`));
      }
    }
  });
});

test.describe('staging auto-deploy (deploy-staging.yml)', () => {
  test('triggers on push to staging and on manual dispatch', () => {
    const text = workflow('deploy-staging.yml');
    expect(triggerBlock(text, 'push')).toMatch(/\bstaging\b/);
    expect(topLevelBlock(text, 'on')).toMatch(/\bworkflow_dispatch\b/);
  });

  test('authenticates with the STAGING_DEPLOY_TOKEN secret', () => {
    expect(workflow('deploy-staging.yml')).toMatch(
      /secrets\.STAGING_DEPLOY_TOKEN/,
    );
  });

  test('dispatches the staging site workflow with gh workflow run', () => {
    const text = workflow('deploy-staging.yml');
    expect(text).toMatch(/gh workflow run/);
    expect(text).toMatch(/diego-palla\/webstg\.diegopalla\.com/);
    expect(
      text,
      'the dispatched workflow file is configurable, default deploy.yml',
    ).toMatch(/deploy\.yml/);
  });

  test('has a concurrency group and read-only permissions', () => {
    const text = workflow('deploy-staging.yml');
    expect(text).toMatch(/^concurrency:/m);
    expectReadOnlyPermissions(text, 'deploy-staging.yml');
  });

  test('never deploys production', () => {
    expect(workflow('deploy-staging.yml')).not.toMatch(/deploy-pages/);
  });
});

test.describe('promote (promote.yml)', () => {
  test('is manual with confirm defaulting to false and a force_deploy input', () => {
    const text = workflow('promote.yml');
    expect(topLevelBlock(text, 'on')).toMatch(/\bworkflow_dispatch\b/);
    const confirm = nestedBlock(text, 'confirm');
    expect(confirm, 'workflow_dispatch.inputs.confirm must exist').not.toBe('');
    expect(confirm).toMatch(/default:\s*false/);
    expect(text).toMatch(/\bforce_deploy\b/);
  });

  test('guards the merge and the fallback dispatch on confirm', () => {
    const text = workflow('promote.yml');
    expect(
      text,
      'promote.yml needs an if: guard on confirm',
    ).toMatch(/if:[^\n]*confirm/i);
  });

  test('authenticates with the STAGING_DEPLOY_TOKEN secret', () => {
    expect(workflow('promote.yml')).toMatch(/secrets\.STAGING_DEPLOY_TOKEN/);
  });

  test('opens or reuses the staging -> master pull request', () => {
    const text = workflow('promote.yml');
    expect(text).toMatch(/gh pr create/);
    expect(text).toMatch(/gh pr list/);
    expect(text).toMatch(/--base\s+master/);
    expect(text).toMatch(/--head\s+staging/);
  });

  test('waits for checks and merges the guarded head commit', () => {
    const text = workflow('promote.yml');
    expect(text).toMatch(/gh pr checks/);
    expect(text).toMatch(/gh pr merge/);
    expect(text).toMatch(/--match-head-commit/);
  });

  test('can dispatch the production deploy as fallback', () => {
    expect(workflow('promote.yml')).toMatch(/deploy-pages\.yml/);
  });

  test('has read-only permissions', () => {
    expectReadOnlyPermissions(workflow('promote.yml'), 'promote.yml');
  });
});

test.describe('revert (revert-staging.yml)', () => {
  test('is manual with a required pr input', () => {
    const text = workflow('revert-staging.yml');
    expect(topLevelBlock(text, 'on')).toMatch(/\bworkflow_dispatch\b/);
    const pr = nestedBlock(text, 'pr');
    expect(pr, 'workflow_dispatch.inputs.pr must exist').not.toBe('');
    expect(pr).toMatch(/required:\s*true/);
  });

  test('validates that the pull request was merged into staging', () => {
    const text = workflow('revert-staging.yml');
    expect(text).toMatch(/gh pr view/);
    expect(text).toMatch(/baseRefName/);
    expect(text).toMatch(/mergedAt/);
  });

  test('creates a revert commit and opens the pull request against staging', () => {
    const text = workflow('revert-staging.yml');
    expect(text).toMatch(/git revert[^\n]*-m\s*1/);
    expect(text).toMatch(/gh pr create/);
    expect(text).toMatch(/--base\s+staging/);
  });

  test('merges the revert pull request it creates', () => {
    const text = workflow('revert-staging.yml');
    expect(text).toMatch(/gh pr merge/);
    expect(text).toMatch(/--match-head-commit/);
  });

  test('never pushes directly to staging', () => {
    expect(workflow('revert-staging.yml')).not.toMatch(
      /git push[^\n]*[\s:]staging(?:\s|$)/m,
    );
  });
});

test.describe('production deploy stays master-only', () => {
  test('deploy-pages.yml triggers on push to master only', () => {
    const push = triggerBlock(workflow('deploy-pages.yml'), 'push');
    expect(push, 'deploy-pages.yml must trigger on push').not.toBe('');
    expect(push).toMatch(/\bmaster\b/);
    expect(push).not.toMatch(/\bstaging\b/);
  });
});

test.describe('secret hygiene in every workflow file', () => {
  const workflowFiles = fs
    .readdirSync(workflowsDir)
    .filter((name) => /\.ya?ml$/.test(name));

  for (const name of workflowFiles) {
    test(`${name} never carries credential material`, () => {
      const text = fs.readFileSync(path.join(workflowsDir, name), 'utf8');
      expect(text, 'no GitHub token literals').not.toMatch(
        /\bghp_[A-Za-z0-9]{20,}|\bgithub_pat_[A-Za-z0-9_]{20,}/,
      );
      expect(text, 'never echo a secret expression').not.toMatch(
        /(echo|printf)[^\n]*\$\{\{\s*secrets\./,
      );
      expect(text, 'never enable shell tracing').not.toMatch(
        /(^|\s)set\s+-[a-zA-Z]*x/m,
      );
      expect(
        credentialFindings(text),
        'no literal assignment to a token/secret variable',
      ).toEqual([]);
    });
  }
});

test.describe('documentation', () => {
  test('11-infrastructure.md documents the STAGING_DEPLOY_TOKEN secret and its scope', () => {
    const doc = repoFile('docs/11-infrastructure.md');
    expect(doc).toMatch(/STAGING_DEPLOY_TOKEN/);
    expect(doc).toMatch(/Actions secret/i);
    expect(doc).toMatch(/(actions|contents|pull[- ]requests)[^\n]{0,30}write/i);
  });

  test('11-infrastructure.md documents the owner-executed branch settings', () => {
    const doc = repoFile('docs/11-infrastructure.md');
    expect(doc).toMatch(
      /default branch[\s\S]{0,120}?staging|staging[\s\S]{0,120}?default branch/i,
    );
    expect(doc).toMatch(/refs\/heads\/master/);
    expect(doc).toMatch(/refs\/heads\/staging/);
    expect(doc).toMatch(/ruleset/i);
  });

  test('11-infrastructure.md documents the promote and revert runbooks', () => {
    const doc = repoFile('docs/11-infrastructure.md');
    expect(doc).toMatch(/promote\.yml/);
    expect(doc).toMatch(/revert-staging\.yml/);
  });

  test('04-content-and-data-policy.md records the Actions-secret exception by name and scope', () => {
    const doc = repoFile('docs/04-content-and-data-policy.md');
    expect(doc).toMatch(/STAGING_DEPLOY_TOKEN/);
    expect(doc).toMatch(/scope|permission/i);
    expect(doc, 'the policy never records a secret value').not.toMatch(
      /ghp_|github_pat_/,
    );
    expect(doc).not.toMatch(/STAGING_DEPLOY_TOKEN\s*[:=]\s*[A-Za-z0-9_-]{20,}/);
  });

  test('06-test-plan.md §4 mentions CI on staging', () => {
    const doc = repoFile('docs/06-test-plan.md');
    const start = doc.indexOf('## 4.');
    expect(
      start,
      '06-test-plan.md must keep its §4 CI wiring section',
    ).toBeGreaterThanOrEqual(0);
    const next = doc.indexOf('\n## ', start + 1);
    const section = doc.slice(start, next === -1 ? undefined : next);
    expect(section).toMatch(/\bstaging\b/);
  });
});
