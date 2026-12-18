import test from 'node:test'
import assert from 'node:assert/strict'
import {nectarPoints, scores, standings} from '../src/scoring.js'

test('nectar splits places, excludes zero and rounds down',()=>{
  for (const [amounts,points] of [
    [[3,2,1,0],[5,2,0,0]],[[4,4,3],[3,3,0]],[[1,2,1],[1,5,1]],
    [[0,0],[0,0]],[[2,2,2],[2,2,2]],[[1,0],[5,0]]
  ]) assert.deepEqual(amounts.map(n=>nectarPoints(amounts,n)),points)
})
test('Tyrants: full control adds two per site, tied players share victory',()=>{
  const results=scores('tyrants',[{name:'A',sites:12,full:3,trophies:4,deck:21,inner:7,tokens:8},{name:'B',deck:58}],{})
  assert.deepEqual(results.map(r=>r.total),[58,58])
  assert.deepEqual(standings(results).map(r=>r.rank),[1,1])
})
test('Wingspan: only active expansions score and unused food breaks ties',()=>{
  const people=[{name:'A',birds:22,bonus:3,goals:4,eggs:1,cached:5,tucked:2,duet:5,humming:-3,forest:3,water:1,grass:1},{name:'B',birds:37,food:4,forest:3,water:2}]
  const base=scores('wings',people,{europe:true})
  assert.deepEqual(base.map(r=>r.total),[37,37])
  assert.equal(standings(base)[0].name,'B')
  const all=scores('wings',people,{duet:true,america:true,oceania:true,asia:true})
  assert.deepEqual(all.map(r=>r.total),[49,45])
})
