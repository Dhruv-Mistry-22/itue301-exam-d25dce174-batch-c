const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { once } = require('node:events');
const express = require('express');
const mongoose = require('mongoose');
const hubCache = require('../utils/hubCache');
const hubRoutes = require('../routes/hubs');

function getHubs(port) {
  return new Promise((resolve, reject) => {
    const request = http.get({ host: '127.0.0.1', port, path: '/api/v1/hubs' }, (response) => {
      const chunks = [];
      response.on('data', (chunk) => chunks.push(chunk));
      response.on('end', () => resolve({
        cache: response.headers['x-cache'],
        body: JSON.parse(Buffer.concat(chunks).toString())
      }));
    });
    request.on('error', reject);
  });
}

test('reports a hub cache MISS then HIT in response headers', async () => {
  const originalModel = mongoose.model;
  let databaseReads = 0;
  mongoose.model = (name) => {
    assert.equal(name, 'Hub');
    return {
      find() {
        databaseReads += 1;
        return {
          sort() {
            return { lean: async () => [{ name: 'Ahmedabad Central' }] };
          }
        };
      }
    };
  };

  hubCache.invalidate();
  const app = express();
  app.use('/api/v1/hubs', hubRoutes);
  const server = app.listen(0, '127.0.0.1');

  try {
    await once(server, 'listening');
    const port = server.address().port;
    const first = await getHubs(port);
    const second = await getHubs(port);

    assert.equal(first.cache, 'MISS');
    assert.equal(second.cache, 'HIT');
    assert.deepEqual(first.body, second.body);
    assert.equal(databaseReads, 1);
  } finally {
    hubCache.invalidate();
    mongoose.model = originalModel;
    const closed = once(server, 'close');
    server.close();
    await closed;
  }
});
