const { EventEmitter } = require('node:events');

const parcelEvents = new EventEmitter();

parcelEvents.on('parcelBooked', ({ trackingId }) => {
  setImmediate(() => {
    console.info(`[notification] Booking notification processed for parcel ${trackingId}.`);
  });
});

module.exports = parcelEvents;
