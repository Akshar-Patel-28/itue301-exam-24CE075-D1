const EventEmitter = require('events');

class ParcelEventEmitter extends EventEmitter {}

// Export a single shared instance across the backend
module.exports = new ParcelEventEmitter();
