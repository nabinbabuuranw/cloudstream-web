import {describe,it,expect} from 'vitest';
import {validatePublicHttpsUrl,rateLimit} from '../src/lib/security';
import {classifyPlugin,compatibilityLabel} from '../src/providers/adapters';
describe('SSRF guards',()=>{
 it('rejects http',async()=>{await expect(validatePublicHttpsUrl('http://example.com/repo.json')).rejects.toThrow()});
 it('rejects localhost',async()=>{await expect(validatePublicHttpsUrl('https://localhost/repo.json')).rejects.toThrow()});
 it('rejects private IP',async()=>{await expect(validatePublicHttpsUrl('https://192.168.1.1/repo.json')).rejects.toThrow()});
 it('rejects credentials in URL',async()=>{await expect(validatePublicHttpsUrl('https://user:pass@example.com/x')).rejects.toThrow()});
 it('accepts public https',async()=>{const u=await validatePublicHttpsUrl('https://raw.githubusercontent.com/recloudstream/extensions/master/repo.json');expect(u.hostname).toBe('raw.githubusercontent.com')});
});
describe('compatibility',()=>{
 it('IA has native adapter',()=>expect(classifyPlugin('InternetArchiveProvider')).toBe('native-adapter-available'));
 it('unknown android plugin unsupported',()=>expect(classifyPlugin('SomeScraperProvider')).toBe('unsupported'));
 it('labels honest',()=>expect(compatibilityLabel('unsupported')).toMatch(/Unsupported/));
});
describe('rate limit',()=>{it('blocks after limit',()=>{const k='t'+Date.now();expect(rateLimit(k,2)).toBe(true);expect(rateLimit(k,2)).toBe(true);expect(rateLimit(k,2)).toBe(false)})});
