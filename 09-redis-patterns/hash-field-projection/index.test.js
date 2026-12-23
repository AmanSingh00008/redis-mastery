import test from 'node:test';
import assert from 'node:assert/strict';
import { projectHashFields } from './index.js';
test('hash-field-projection command contract and edge cases',async()=>{
const seen=[];const r={hmget:async(...args)=>(seen.push(args),['',null,'3'])};assert.deepEqual(await projectHashFields(r,'profile',['__proto__','missing','age']),[{field:'__proto__',value:'',present:true},{field:'missing',value:null,present:false},{field:'age',value:'3',present:true}]);assert.deepEqual(seen,[['profile','__proto__','missing','age']]);await assert.rejects(projectHashFields(r,'profile',[]),RangeError);
});
