import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {audit, checkBudget} from './audit.js'

test('listing sample matches schema and retains leading zeros',()=>{
  const csv=JSON.parse(readFileSync(new URL('./.actor/input.json',import.meta.url))).properties.csv.prefill
  const rows=audit({csv})
  assert.deepEqual(rows.map(r=>r.status),['conflict','conflict','unique'])
  assert.equal(rows[1].sku,'001')
  assert.equal(rows[1].firstRecord,1)
  assert.deepEqual(JSON.parse(rows[0].conflicts),['variant price'])
})
test('quoted multiline CSV, BOM, blank identifiers and case options',()=>{
  const csv='\uFEFFcode,price\r\n"A,1","5\n6"\r\n"a,1","5\n6"\r\n,7\r\n ,9'
  const options={csv,skuColumn:'Code'}
  assert.equal(audit(options)[0].status,'unique')
  const result=audit({...options,ignoreCase:true})
  assert.deepEqual(result.map(x=>x.status),['duplicate','duplicate','missing','missing'])
  assert.equal(result[3].occurrences,1)
})
test('missing comparison values and user-selected fields',()=>{
  const csv='sku,cost,price\nx,,7\nx,1,7'
  assert.equal(audit({csv})[1].status,'duplicate')
  assert.equal(audit({csv,compareColumns:['cost']})[0].status,'conflict')
})
test('spreadsheet protection and arbitrary keys',()=>{
  const rows=audit({csv:'sku,barcode\n=1+2,+123\n__proto__,9'})
  assert.equal(rows[0].sku,"'=1+2")
  assert.equal(rows[1].status,'unique')
})
test('reject ambiguous or oversized inputs',()=>{
  for(const csv of ['', 'sku','a\nx','sku,SKU\nx,y','sku\nx,y','sku\n"broken','sku\n'+'a'.repeat(513),'a'.repeat(2000001)])
    assert.throws(()=>audit({csv}))
  for(const compareColumns of [['sku'],['absent'],['price','Price'],false])
    assert.throws(()=>audit({csv:'sku,price\nx,2',compareColumns}))
})
test('maximum batch, no silent truncation',()=>{
  const csv='sku,price\n'+'x,5\n'.repeat(10000)
  assert.equal(audit({csv})[9999].occurrences,10000)
  assert.throws(()=>audit({csv:csv+'x,6'}))
})
test('reject short budgets and misconfigured events before upload',()=>{
  const perEventPrices={'apify-default-dataset-item':0.00045}
  const manager={getPricingInfo:()=>({pricingModel:'PAY_PER_EVENT',perEventPrices}),calculateMaxEventChargeCountWithinLimit:()=>10}
  checkBudget(manager,10)
  assert.throws(()=>checkBudget(manager,11),/budget/)
  perEventPrices.extra=1
  assert.throws(()=>checkBudget(manager,1),/pricing/)
})

import {spawnSync} from 'node:child_process'
import {openSync,closeSync,mkdtempSync, mkdirSync, writeFileSync, existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

test('SDK simulation uses one local credit per output row',()=>{
  for (const limit of [2,3]) {
    const cwd=mkdtempSync(join(tmpdir(),'sku-test-'))
    const store=join(cwd,'storage/key_value_stores/default')
    mkdirSync(store,{recursive:true})
    writeFileSync(join(store,'INPUT.json'),JSON.stringify({csv:'sku,price\na,1\na,2\nb,4'}))
    const log=join(cwd,'run.log'), fd=openSync(log,'w')
    const result=spawnSync(process.execPath,[fileURLToPath(new URL('./main.js',import.meta.url))],{cwd,stdio:['ignore',fd,fd],encoding:'utf8',env:{
      PATH:process.env.PATH,HOME:cwd,ACTOR_MAX_TOTAL_CHARGE_USD:String(limit),APIFY_CHARGED_ACTOR_EVENT_COUNTS:'{}',
      APIFY_ACTOR_PRICING_INFO:JSON.stringify({pricingModel:'PAY_PER_EVENT',pricingPerEvent:{actorChargeEvents:{'apify-default-dataset-item':{eventPriceUsd:0.00045,eventTitle:'Record'}}}})
    }})
    closeSync(fd)
    const output=readFileSync(log,'utf8')
    if(limit===2){
      assert.notEqual(result.status,0)
      assert.match(output,/budget too small/)
      assert.equal(existsSync(join(cwd,'storage/datasets/default/000000001.json')),false)
    }else{
      assert.equal(result.status,0,output)
      assert.deepEqual(JSON.parse(readFileSync(join(store,'OUTPUT.json'))).counts,{conflict:2,unique:1})
    }
  }
})

test('shared barcodes flag both distinct SKUs but preserve leading zeros',()=>{
  const rows=audit({csv:'SKU,Variant Barcode\na,001\nb,001\nc,1\n,1'})
  assert.deepEqual(rows.map(r=>r.needsReview),[true,true,false,true])
  assert.deepEqual(JSON.parse(rows[0].issues),['shared barcode: variant barcode'])
  assert.equal(rows[1].issues,rows[0].issues)
})
test('case folding and selected fields govern quality checks',()=>{
  const rows=audit({csv:'SKU,Barcode,Price\na,1,-2\nA,1,0.00',ignoreCase:true,compareColumns:['Barcode']})
  assert.equal(rows[0].issues,'[]')
})
test('price format and empty fields',()=>{
  const rows=audit({csv:'sku,price,barcode\na,-1,\nb,,7\nc,0.00,8\nd,USD9,9'})
  assert.deepEqual(JSON.parse(rows[0].issues),['invalid price: price','missing: barcode'])
  assert.deepEqual(JSON.parse(rows[1].issues),['missing: price'])
  assert.equal(rows[2].needsReview,false)
  assert.equal(rows[3].needsReview,true)
})
test('refuse a mismatched Store rate',()=>{
  assert.throws(()=>checkBudget({getPricingInfo:()=>({pricingModel:'PAY_PER_EVENT',perEventPrices:{'apify-default-dataset-item':0.001}})},1),/pricing/)
})
