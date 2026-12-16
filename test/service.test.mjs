import test from 'node:test'
import assert from 'node:assert/strict'
import worker from '../src/worker.mjs'
import {verifyAccount} from '../scripts/apify.mjs'

const request = (method, path = '/health') => worker.fetch(new Request('https://example.org' + path, {method}))

test('health reports local liveness', async () => {
  const result = await request('GET')
  assert.equal(result.status, 200)
  assert.deepEqual(await result.json(), {service: 'amge', status: 'ok'})
  assert.equal(await (await request('HEAD')).text(), '')
})
test('unsupported methods and paths', async () => {
  assert.equal((await request('POST')).status, 405)
  assert.equal((await request('GET', '/other')).status, 404)
})
test('Apify identity check only reads the authenticated profile', async () => {
  await verifyAccount('fake', (url, init) => {
    assert.equal(url, 'https://api.apify.com/v2/users/me')
    assert.equal(init.headers.Authorization, 'Bearer fake')
    assert.equal(init.redirect, 'error')
    return Response.json({data: {username: 'tuneful_addax'}})
  })
})
test('reject missing credentials, failed requests and wrong account', async () => {
  await assert.rejects(verifyAccount(''), /required/)
  await assert.rejects(verifyAccount('fake', () => new Response(null, {status: 401})), /401/)
  await assert.rejects(verifyAccount('fake', () => Response.json({data: {username: 'other'}})), /Unexpected/)
})
