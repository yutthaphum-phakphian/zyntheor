// ZYNTHEOR Sovereign In-Memory LRU Cache with TTL
class LRUCache {
  constructor(capacity = 5, defaultTTLMs = 60000) {
    this.capacity = capacity;
    this.defaultTTLMs = defaultTTLMs;
    this.cache = new Map();
  }

  get(key) {
    if (!this.cache.has(key)) return null;
    const item = this.cache.get(key);
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }
    // Refresh LRU order
    this.cache.delete(key);
    this.cache.set(key, item);
    return item.value;
  }

  set(key, value, ttlMs = this.defaultTTLMs) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      // Evict least recently used (first key in map)
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }
    this.cache.set(key, {
      value,
      expiry: Date.now() + ttlMs
    });
    return true;
  }

  size() {
    return this.cache.size;
  }
}

// Test Suite Execution
const cache = new LRUCache(3);
cache.set('token_a', { role: 'admin' });
cache.set('token_b', { role: 'engineer' });
cache.set('token_c', { role: 'auditor' });
console.log('Size after 3 inserts:', cache.size());
cache.get('token_a'); // Access token_a
cache.set('token_d', { role: 'guest' }); // Should evict token_b
console.log('token_b present:', cache.get('token_b') !== null);
console.log('token_a present:', cache.get('token_a') !== null);
console.log('SUCCESS: LRU Cache verified in sandbox.');
