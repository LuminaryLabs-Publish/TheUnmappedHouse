import {make,act,initial,roomFactory,params,runtime} from '../src/monarch/house.js'
import assert from 'node:assert/strict'
const r=await make(0,33,{intro:true})
assert.equal((await act(r,initial(r),0)).state.open,true)
assert.equal((await act(r,initial(r),1)).state.open,false)
let x=await roomFactory.run(params(0,33),{record:true})
assert.deepEqual((await runtime.reproduce(x.receipt)).outputs,x.outputs)
console.log('Bedroom replay, entry, open and distractor passed')
