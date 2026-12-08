const parcelEvents = require('../events/parcelEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    const startTime = new Date().toISOString();
    console.log(
      `[NOTIFY] start | ${startTime} | Sending SMS for ${trackingId} to ${destinationCity} (customer: ${email})`
    );

    // Simulate 2-second SMS gateway delay
    await delay(2000);

    const doneTime = new Date().toISOString();
    console.log(
      `[NOTIFY] done  | ${doneTime} | SMS sent for ${trackingId} to ${destinationCity} (customer: ${email})`
    );
  } catch (err) {
    console.error(`[NOTIFY] error | ${new Date().toISOString()} | ${err.message}`);
  }
});
