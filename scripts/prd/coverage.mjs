import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync} from 'node:fs';

const read = path => readFileSync(path, 'utf8');
const lint = execFileSync(process.execPath, ['scripts/prd/prd.mjs','check'], {encoding:'utf8'});
console.log(lint.trim());
assert.match(lint, / 0 errors, 0 warnings/);
const cfg = JSON.parse(read('docs/prd/prd.config.json'));
const {requirements, findings, phases, tasks} = JSON.parse(read(cfg.ledger));
const requirementsInPrd = read(cfg.requirementsSource).split('\n')
  .filter(line => /^\| N?FR-\d+ /.test(line)).map(line => {
    const [id,title,priority,phase,link,acceptance] = line.split('|').slice(1,-1).map(x => x.trim());
    return {id,title,priority,phase,spec:link.match(/\(\.\.\/(.+)\)/)[1],acceptance};
  });
let severity;
const findingsInAudit = [];
for (const line of read(cfg.findingsSource).split('\n')) {
  const heading = line.match(/^## (P\d+) /);
  if (heading) severity = heading[1];
  const finding = line.match(/^#### (GD-\d+) · (.*)$/);
  if (finding) findingsInAudit.push({id:finding[1],severity,title:finding[2]});
}
assert.deepEqual(requirements,requirementsInPrd,'PRD and ledger differ');
assert.deepEqual(findings,findingsInAudit,'Audit and ledger differ');
for (const [records,key] of [[requirements,'reqs'],[findings,'findings']]) {
  const declared = new Set(records.map(r => r.id));
  assert.ok(declared.size && declared.size === records.length, `Missing or duplicate ${key}`);
  assert.deepEqual(new Set(tasks.flatMap(t => t[key])),declared,`Unknown or unmapped ${key}`);
}
for (const card of [...requirements,...tasks]) {
  const [file,anchor] = card.spec.split('#');
  assert.ok(file.startsWith('specs/gen-drive-desktop/') && !file.includes('..'));
  const headings = read(`docs/${file}`).split('\n').filter(s => s.startsWith('## '))
    .map(s => s.slice(3).toLowerCase().replaceAll(' ','-'));
  assert.ok(headings.includes(anchor),`${card.id} missing ${card.spec}`);
}
for (const phase of phases) {
  const cards = tasks.filter(t => t.phase === phase.id);
  for (const wave of Object.keys(phase.waves))
    assert.ok(cards.some(t => t.wave === wave),`Empty wave ${wave}`);
  for (const t of cards) {
    assert.ok(t.files.length && t.reqs.length && t.acceptance.length <= 5, t.id);
    assert.ok(!t.files.some(f => /(^\/|\.\.|oxicloud-desktop|inbuxawebmail|mailflare\.config\.json)/i.test(f)),t.id);
    for (const id of t.depends_on)
      assert.notEqual(tasks.find(d => d.id === id).wave,t.wave,`${t.id}: same-wave prerequisite`);
    if (t.status === 'done') {
      assert.equal(t.verification?.verdict,'approve',t.id);
      for (const criterion of t.acceptance)
        assert.ok(t.verification.criteria?.some(c => c.criterion === criterion && c.status === 'met' && c.evidence?.trim()),t.id);
    }
  }
}
const must = requirements.filter(r => r.priority === 'Must').length;
console.log(`Mapped ${requirements.length}/${requirements.length} requirements (${must} Must), ${findings.length}/${findings.length} findings, ${tasks.length} task cards`);
