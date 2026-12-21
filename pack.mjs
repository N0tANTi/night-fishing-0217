// Inline the local sources so the game can travel as one offline file.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const html=read('index.html')
 .replace(/<link rel="stylesheet" href="([^"]+)">/g,(_,name)=>'<style>\n'+read(name)+'\n</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>'<script>\n'+read(name)+'\n</script>');
mkdirSync(new URL('out/',import.meta.url),{recursive:true});
writeFileSync(new URL('out/夜钓.html',import.meta.url),html);
writeFileSync(new URL('out/空格之夏.html',import.meta.url),html.replace('<html lang="zh-CN">','<html lang="zh-CN" data-keys>'));
console.log('out/夜钓.html + out/空格之夏.html');
