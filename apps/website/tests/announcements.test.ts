import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ANNOUNCEMENTS_DIR = join(process.cwd(), 'src', 'content', 'announcements');

describe('Release & Security Announcements Content', () => {
  const files = readdirSync(ANNOUNCEMENTS_DIR).filter((f) => f.endsWith('.md'));

  it('includes all expected versions from v0.1.0 through v0.7.0', () => {
    expect(files.sort()).toEqual([
      'v0-1-0.md',
      'v0-2-0.md',
      'v0-3-0.md',
      'v0-4-0.md',
      'v0-5-0.md',
      'v0-6-0.md',
      'v0-7-0.md',
    ]);
  });

  it('validates frontmatter metadata and blocks unsafe script/HTML injection', () => {
    for (const file of files) {
      const content = readFileSync(join(ANNOUNCEMENTS_DIR, file), 'utf-8');
      expect(content).toMatch(/^---\r?\n/);
      expect(content).toMatch(/version:\s*"v\d+\.\d+\.\d+"/);
      expect(content).toMatch(/title:\s*".+"/);
      expect(content).toMatch(/date:\s*"\d{4}-\d{2}-\d{2}"/);
      expect(content).toMatch(/category:\s*"(release|security)"/);
      expect(content).toMatch(/summary:\s*".+"/);

      expect(content.toLowerCase()).not.toContain('<script');
      expect(content.toLowerCase()).not.toContain('javascript:');
      expect(content).not.toMatch(/\bon[a-z]+\s*=/i);
    }
  });
});
