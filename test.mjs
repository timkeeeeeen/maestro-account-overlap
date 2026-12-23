import test from 'node:test'
import assert from 'node:assert/strict'
import {compare,report} from './docs/check.mjs'
const sample = 'north.example'
const classify = (a,b) => compare(a,b).rows[0].status
test('normalizes exact matches',()=>assert.equal(classify('WWW.North.Example. ',sample),'Exclude'))
test('exact takes priority',()=>assert.equal(classify(sample,'uk.north.example\n'+sample),'Exclude'))
test('review both parent directions',()=>{
  assert.equal(classify('a.b.'+sample,sample),'Review')
  assert.equal(classify(sample,'a.b.'+sample),'Review')
})
test('no sibling or suffix guess',()=>{
  assert.equal(classify('shop.'+sample,'uk.'+sample),'Unmatched')
  assert.equal(classify('due'+sample,sample),'Unmatched')
  assert.equal(classify('xx.co.uk','yy.co.uk'),'Unmatched')
})
test('retains first line and counts duplicate exclusions',()=>{
  const x=compare('\r\n'+sample+'\r\nWWW.NORTH.EXAMPLE',sample+'\n'+sample)
  assert.deepEqual([x.rows[0].line,x.rows.length,x.duplicates,x.repeatedExclusions],[2,1,1,1])
})
test('no false reassurance with missing exclusions',()=>assert.throws(()=>compare(sample,'\n\n')))
test('rejects URLs, emails, formulas and bad labels',()=>{
  for (const h of ['https://a.io','name@a.io','=A2.test','@abc.test','+x.example','-a.example','a-.example','a/b','127.0.0.1','a..io','x.xn--p1ai','xn--t.example','é.co','a.b.c..','x'.repeat(64)+'.com','new,foo.org']) assert.throws(()=>compare(h,sample))
})
test('full check stops at invalid exclusion line without echoing it',()=>assert.throws(()=>compare(sample,'b.example\nPRIVATE'),e=>e.message.includes('line 2')&&!e.message.includes('PRIVATE')))
test('sales limit enforced',()=>assert.throws(()=>compare((sample+'\n').repeat(25001),sample)))
test('handles 25000 unique targets',()=>assert.equal(compare(Array.from({length:25000},(_,i)=>'x'+i+'.example').join('\n'),sample).rows.length,25000))
test('review file includes all statuses and plain domains',()=>assert.equal(report(compare('North.example\nuk.north.example\neast.example',sample)), 'domain,sales_line,status,example_exclusion\r\nnorth.example,1,Exclude,north.example\r\nuk.north.example,2,Review,north.example\r\neast.example,3,Unmatched,\r\n'))
