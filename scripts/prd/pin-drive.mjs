// Extract only wire metadata from a reviewed MIT server revision, never from a working tree.
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdirSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const [server,revision,expected]=process.argv.slice(2);
assert.match(revision,/^[a-f0-9]{40}$/);
assert.match(expected,/^[a-f0-9]{64}$/);
const raw=execFileSync('git',['-C',server,'show',`${revision}:resources/gen/openapi.json`],{maxBuffer:32*1024*1024});
const digest=createHash('sha256').update(raw).digest('hex');
assert.equal(digest,expected,'Unapproved schema digest');
const source=JSON.parse(raw);
const operations=Object.fromEntries(Object.entries(source.paths).map(([path,item])=>[path,Object.keys(item).filter(m=>/^(get|put|post|patch|delete|head|options)$/.test(m))]));
const dtoNames=['ServerConfigDto','AuthDto','OidcAuthDto','OidcExchangeDto','AuthResponseDto','SelfUserDto','FullUserDto','PublicUserDto','FileDto','FolderDto','ShareDto','CreateUploadRequest','CreateUploadResponseDto','CompleteUploadResponse','EditorUrlResponse'];
const schemas=Object.fromEntries(dtoNames.map(name=>{
  const schema=source.components.schemas[name];
  assert.ok(schema?.properties,`Missing ${name}`);
  const fields=Object.fromEntries(Object.entries(schema.properties).map(([key,field])=>[key,field.$ref?.split('/').at(-1)||field.type||'union']));
  return [name,{required:schema.required||[],fields}];
}));
const pin={repository:'https://github.com/geniusdynamics/gen-drive',revision,sha256:digest,version:source.info.version,operations,schemas};
mkdirSync('docs/audit/2026-12-desktop/evidence',{recursive:true});
writeFileSync('docs/audit/2026-12-desktop/evidence/drive-contract.json',JSON.stringify(pin,null,2)+'\n');
console.log(pin.version,revision,digest,Object.keys(operations).length,'paths',dtoNames.length,'DTOs');
