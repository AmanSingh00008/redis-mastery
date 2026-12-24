import test from 'node:test';
import assert from 'node:assert/strict';
import { existingKeys } from './index.js';
test("Count existing keys using bounded pipeline",async()=>{let keys=[];const p={exists(k){keys.push(k);return this},exec:async()=>[[null,1],[null,0]]};assert.deepEqual(await existingKeys({pipeline:()=>p},['a','a','b']),{existing:['a'],missing:['b']});assert.deepEqual(keys,['a','b']);assert.deepEqual(await existingKeys({},[]),{existing:[],missing:[]});await assert.rejects(existingKeys({pipeline:()=>({...p,exec:async()=>[[new Error('failure'),null]]})},['a']));});
