const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', async (details) => {
  const timestamp = () => new Date().toISOString();
  try {
    console.log(`[NOTIFY] start ${timestamp()} trackingId=${details.trackingId} email=${details.email}`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(`[NOTIFY] done ${timestamp()} trackingId=${details.trackingId} destination=${details.destinationCity}`);
  } catch (error) {
    console.error(`[NOTIFY] failed ${timestamp()}`, error.message);
  }
});
