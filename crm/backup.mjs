import {DatabaseSync,backup} from 'node:sqlite';
import {mkdir,rename} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
export async function snapshot(data,dest){
 const folder=join(dest,new Date().toISOString().replaceAll(':','-'));
 await mkdir(folder,{mode:0o700});
 const source=new DatabaseSync(join(data,'private.sqlite'),{readOnly:true});
 const temp=join(folder,'unverified.sqlite');
 try{await backup(source,temp)}finally{source.close()}
 const copy=new DatabaseSync(temp,{readOnly:true});
 try{
  if(copy.prepare('PRAGMA integrity_check').get().integrity_check!=='ok'||
     copy.prepare('SELECT count(*) AS n FROM owner').get().n!==1)throw Error('Backup validation failed');
  for(const name of ['leads','history'])copy.prepare('SELECT count(*) FROM '+name).get();
 }finally{copy.close()}
 await rename(temp,join(folder,'private.sqlite'));
 return folder;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 process.umask(0o077);
 if(!process.env.CRM_DATA||!process.env.CRM_BACKUPS)throw Error('Set CRM_DATA and CRM_BACKUPS');
 console.log('Verified SQLite backup',await snapshot(process.env.CRM_DATA,process.env.CRM_BACKUPS));
}
