import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';

const read=f=>readFileSync(f,'utf8');
const folder='docs/audit/2026-12-desktop/evidence';
const server=JSON.parse(read(`${folder}/drive-contract.json`));
const paths=new Set(Object.keys(server.operations).map(p=>p.replace(/\{[^}]+\}/g,'{}')));
const client=read('lib/core/network/api_endpoints.dart');
const endpoints=[...client.matchAll(/static (?:const )?String (\w+)(?:\([^)]*\))?\s*(?:=>|=)\s*'([^']+)'/g)]
  .map(([,name,template])=>({name,path:'/api'+template.replace(/\$\w+/g,'{}')}));
const missing=endpoints.filter(e=>!paths.has(e.path));
const dart=readdirSync('lib',{recursive:true}).filter(f=>f.endsWith('.dart')&&!f.endsWith('.g.dart'));
const text=dart.map(f=>read('lib/'+f)).join('\n');
const config=read('lib/core/config/constants.dart');
const sync=read('lib/core/sync/sync_engine.dart');
const router=read('lib/app_router.dart');
const providers=read('lib/providers.dart');
const files=read('lib/data/dtos/files/file_dto.dart');
const user=read('lib/data/dtos/auth/auth_dtos.dart');
const chunk=read('lib/data/datasources/remote/chunked_upload_datasource.dart');
const share=read('lib/data/dtos/shares/share_dtos.dart');
const findings={
  routeDrift:missing.length,
  missingGeniusId:Number(!text.includes('GENIUSID_ISSUER_URL')||!text.includes('org_id')),
  globalTokenKeys:Number(config.includes("keyAccessToken = 'access_token'")),
  tokenPresenceOnly:Number(router.includes('isLoggedIn = token != null')),
  dbPathFallback:Number(providers.includes("orElse: () => ''")),
  nonJsonQueue:Number(sync.includes('task.payload?.toString()')),
  uploadExpiryMismatch:Number(server.schemas.CreateUploadResponseDto.fields.expires_at==='integer'&&chunk.includes("DateTime.parse(json['expires_at'] as String)")),
  missingFileEtag:Number(server.schemas.FileDto.required.includes('etag')&&!files.includes('etag')),
  flatAuthUser:Number(server.schemas.AuthResponseDto.fields.user==='SelfUserDto'&&user.includes('final UserResponseDto user;')&&!user.includes('SelfUser')),
  requiredSharePermissions:Number(!server.schemas.ShareDto.required.includes('permissions')&&share.includes('required this.permissions')),
};
assert.ok(endpoints.length>50 && paths.size>100,'Unexpectedly small contract scan');
assert.ok(server.operations['/api/uploads/{upload_id}'].includes('head'));
const checks=[`C01 PASS ${endpoints.length} path templates compared with ${paths.size} normalized server paths; ${dart.length} handwritten Dart files`,
 ...Object.entries(findings).map(([k,v],i)=>`C${String(i+2).padStart(2,'0')} ${v?'FAIL':'PASS'} ${k}: ${v}`)];
if(process.argv.includes('--write')){
  const revision=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
  const header=`# Desktop contract scan · 29 December 2026\n\nClient base \`${revision}\`; server \`${server.revision}\` (OpenAPI ${server.version}). [Pinned excerpt](drive-contract.json).\n\n`;
  writeFileSync(`${folder}/probe-2026-12-29.md`,header+'```text\n'+checks.join('\n')+'\n```\n\n## Unmatched client templates\n\n| Symbol | Candidate effective path |\n| --- | --- |\n'+missing.map(e=>`| ${e.name} | \`${e.path}\` |`).join('\n')+'\n\nThe path scan normalizes parameter names and applies the current `/api` base. It cannot establish whether a route is called, validate HTTP methods or prove server behavior. Absent paths may be obsolete, optional or undocumented. Source markers only identify review targets. Runtime tests and actual contracts determine release eligibility.\n');
}
if(process.argv.includes('--json'))console.log(JSON.stringify({metrics:findings,checks,missing}));
else{
  console.log(checks.join('\n'));
  console.log(missing.map(e=>e.path).join(' '));
  if(Object.values(findings).some(Boolean))process.exitCode=1;
}
