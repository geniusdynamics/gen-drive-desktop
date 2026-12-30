// Run Flutter against the current package in isolation. Never traverse the
// preserved upstream clone, local credentials, build output or user profiles.
import {execFileSync, spawnSync} from 'node:child_process';
import {copyFileSync, existsSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {dirname, join} from 'node:path';
import assert from 'node:assert/strict';

const mode = process.argv[2];
assert.ok(['analyze','metrics','tests','probe','runtime','format'].includes(mode));
const dir = mkdtempSync(join(tmpdir(), 'drive-check-'));
const files = execFileSync('git', ['ls-files','-z','--cached','--others','--exclude-standard','--',
  'lib','test','assets','pubspec.yaml','pubspec.lock','l10n.yaml','analysis_options.yaml',
  'scripts/prd/runtime_probe.dart'], {encoding:'utf8'}).split('\0').filter(Boolean);
function run(tool, args, quiet = false) {
  const p = spawnSync(tool, args, {cwd: dir, encoding:'utf8', maxBuffer:32*1024*1024,
    env:{...process.env, FLUTTER_SUPPRESS_ANALYTICS:'true', NO_COLOR:'1'}});
  if (p.error) throw p.error;
  const out = `${p.stdout}${p.stderr}`;
  if (!quiet || p.status !== 0) process.stderr.write(out);
  if (p.status !== 0) throw new Error(`${tool} ${args.join(' ')} exited ${p.status ?? p.signal}`);
  return out;
}
try {
  for (const file of files) {
    if (!existsSync(file)) continue;
    assert.ok(lstatSync(file).isFile(), `Expected regular file: ${file}`);
    mkdirSync(dirname(join(dir,file)), {recursive:true});
    copyFileSync(file, join(dir,file));
  }
  run('flutter',['pub','get','--enforce-lockfile',...(process.env.PRD_OFFLINE === '1' ? ['--offline'] : [])],true);
  if (mode === 'metrics') {
    const out = run('flutter',['analyze','--no-pub','--no-fatal-infos','--no-fatal-warnings'],true);
    const counts = {warning:0,info:0,error:0};
    for (const [,level] of out.matchAll(/^\s*(warning|info|error)\s+•/gm)) counts[level]++;
    const total = out.includes('No issues found') ? 0 : Number(out.match(/(\d+) issues? found/)?.[1]);
    assert.equal(counts.warning+counts.info+counts.error,total,'Unknown analyzer output');
    assert.equal(counts.error,0);
    console.log(JSON.stringify({metrics:counts}));
  }
  if (mode === 'analyze') run('flutter',['analyze','--no-pub']);
  if (mode === 'tests') run('flutter',['test','--no-pub','--reporter','expanded']);
  if (mode === 'format') run('dart',['format','--output=none','--set-exit-if-changed','lib','test','scripts/prd/runtime_probe.dart']);
  if (mode === 'probe' || mode === 'runtime') {
    run('flutter',['test','--no-pub','--reporter','expanded','scripts/prd/runtime_probe.dart'],mode === 'runtime');
    const metrics = JSON.parse(readFileSync(join(dir,'runtime-results.json'),'utf8'));
    assert.equal(Object.keys(metrics).length,7);
    if (mode === 'runtime') console.log(JSON.stringify({metrics}));
    else if (Object.values(metrics).some(Boolean)) process.exitCode = 1;
  }
} finally {
  rmSync(dir,{recursive:true,force:true});
}
