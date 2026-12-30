import {after, before, describe, it} from 'node:test';
import assert from 'node:assert/strict';
import {startServer} from './server-helper.js';

describe('Rooms capacity filter API', () => {
  let server;

  before(async () => {
    server = await startServer();
  });

  after(async () => {
    await server.stop();
  });

  it('returns all rooms when minCapacity is omitted or blank', async () => {
    for (const query of ['', '?date=2027-03-15', '?date=2027-03-15&minCapacity=', '?date=2027-03-15&minCapacity=%20%20']) {
      const {status, body} = await server.api(`/api/rooms${query}`);
      assert.equal(status, 200);
      assert.equal(body.length, 3);
      assert.deepEqual(body.map((r) => r.name), ['Phòng Sen', 'Phòng Trúc', 'Phòng Mai']);
    }
  });

  it('filters rooms with capacity >= minCapacity', async () => {
    const {status, body} = await server.api('/api/rooms?date=2027-03-15&minCapacity=8');
    assert.equal(status, 200);
    assert.deepEqual(body.map((r) => r.name), ['Phòng Trúc', 'Phòng Mai']);
    assert.ok(body.every((r) => r.capacity >= 8));

    const exact = await server.api('/api/rooms?date=2027-03-15&minCapacity=20');
    assert.equal(exact.status, 200);
    assert.deepEqual(exact.body.map((r) => r.name), ['Phòng Mai']);

    const leadingZero = await server.api('/api/rooms?date=2027-03-15&minCapacity=08');
    assert.equal(leadingZero.status, 200);
    assert.deepEqual(leadingZero.body.map((r) => r.name), ['Phòng Trúc', 'Phòng Mai']);
  });

  it('returns an empty array when no room meets minCapacity', async () => {
    const {status, body} = await server.api('/api/rooms?date=2027-03-15&minCapacity=50');
    assert.equal(status, 200);
    assert.deepEqual(body, []);
  });

  it('rejects negative, zero, decimal, non-numeric, or unsafe values with 400', async () => {
    const invalidValues = ['-5', '0', 'abc', '8.5', '1e2', '9007199254740992'];
    for (const value of invalidValues) {
      const {status, body} = await server.api(`/api/rooms?date=2027-03-15&minCapacity=${encodeURIComponent(value)}`);
      assert.equal(status, 400, `Expected 400 for minCapacity=${value}`);
      assert.equal(body.error, 'Số người dự họp phải là số nguyên dương');
    }
  });
});
