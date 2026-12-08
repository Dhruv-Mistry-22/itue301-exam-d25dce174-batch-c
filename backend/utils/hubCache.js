const NodeCache = require('node-cache');

const cache = new NodeCache({ stdTTL: 60, checkperiod: 120 });
const HUBS_KEY = 'all-hubs';

module.exports = {
  get() {
    return cache.get(HUBS_KEY);
  },
  set(hubs) {
    cache.set(HUBS_KEY, hubs);
  },
  invalidate() {
    cache.del(HUBS_KEY);
  }
};
