module.exports = function requestLogger(req, res, next) {
  const startedAt = process.hrtime.bigint();
  res.on('finish', () => {
    const responseTime = Number(process.hrtime.bigint() - startedAt) / 1e6;
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${responseTime.toFixed(2)} ms]`);
  });
  next();
};
