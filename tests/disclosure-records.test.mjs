import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { budgetChange } from '../src/lib/district-disclosures.js';

const snapshot = JSON.parse(fs.readFileSync('src/data/public-content.json', 'utf8'));
const content = key => JSON.parse(snapshot.WebsiteContent.find(row => row.key === key).value);

test('budget changes distinguish percent from ratio and handle zero/missing prior amounts', () => {
  const change = budgetChange(1015860, 890668);
  assert.equal(change.dollars, 125192);
  assert.equal(change.percent.toFixed(2), '14.06');
  assert.equal(budgetChange(900201, 867276).percent.toFixed(2), '3.80');
  assert.deepEqual(budgetChange(90, 100), { dollars: -10, percent: -10 });
  assert.deepEqual(budgetChange(100, 0), { dollars: 100, percent: null });
  assert.equal(budgetChange(null, 100), null);
});

test('imported records keep original bytes and resolve through the public document library', () => {
  const manifest = JSON.parse(fs.readFileSync('audits/2026-12-04-import-manifest.json', 'utf8'));
  for (const record of manifest) {
    const bytes = fs.readFileSync('public' + record.path);
    assert.equal(bytes.length, record.bytes, record.path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), record.sha256, record.path);
    assert.ok(snapshot.Document.some(document => document.file_url === record.path), record.path);
    assert.match(record.source_url, /^https:\/\//);
  }
});

test('financial summary and tax components retain their published source relationships', () => {
  const summary = content('budget_summary');
  for (const row of summary.fiscal_years) {
    assert.ok(snapshot.Document.some(document => document.category === 'budget' && document.file_url === row.source_document));
  }
  for (const row of content('tax_history')) {
    if (row.maintenance_operations == null || row.debt_service == null) continue;
    assert.ok(Math.abs(row.total - row.maintenance_operations - row.debt_service) < 0.000001, String(row.year));
    if (row.source_document) assert.ok(snapshot.Document.some(document => document.file_url === row.source_document));
  }
  // Approval dates come from the meeting record, not the future fiscal-year end.
  const budget = snapshot.Document.find(document => document.file_url === '/migrated/mcmud016_budget_2027.pdf');
  assert.equal(budget.adoption_date, '2026-08-11');
  assert.ok(snapshot.Document.some(document => document.file_url === budget.approval_source_document && document.date === budget.adoption_date));
});

test('December email import preserves originals and excludes disputed records', () => {
  const manifest = JSON.parse(fs.readFileSync('audits/2026-12-08-import-manifest.json', 'utf8'));
  assert.equal(manifest.imported.length, 13);
  assert.equal(manifest.duplicates.length, 11);
  assert.equal(manifest.held.length, 4);
  for (const record of manifest.imported) {
    const bytes = fs.readFileSync('public' + record.path);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), record.sha256);
    const document = snapshot.Document.find(row => row.file_url === record.path);
    assert.equal(document.meeting_id, record.meeting_id);
    assert.ok(snapshot.Meeting.some(row => row.id === document.meeting_id && row.date === document.date));
  }
  const publicHashes = new Set(snapshot.Document.filter(row => row.file_url?.startsWith('/migrated/')).map(row => createHash('sha256').update(fs.readFileSync('public' + row.file_url)).digest('hex')));
  for (const held of manifest.held) assert.ok(!publicHashes.has(held.sha256));
  assert.equal(content('board_members').filter(row => row.uses_district_contact).length, 5);
});
