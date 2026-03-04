const app = require('./src/app');

const server = app.listen(5000, () => {
  console.log('Server started callback — listening:', server.listening);
  try {
    console.log('address:', server.address());
  } catch (e) {
    console.warn('address() threw', e);
  }

  const handles = process._getActiveHandles().map(h => h.constructor.name + (h.address ? ' ' + JSON.stringify(h.address()) : ''));
  console.log('active handles count:', process._getActiveHandles().length);
  console.log('active handles:', handles);
});

process.on('uncaughtException', (err) => console.error('uncaughtException', err));
process.on('unhandledRejection', (err) => console.error('unhandledRejection', err));

setTimeout(() => console.log('still running after 3s'), 3000);
