let ioInstance = null;

function init(io) {
  ioInstance = io;
}

function emitToSite(siteId, event, payload) {
  if(!ioInstance) return;
  ioInstance.to(`site:${siteId}`).emit(event, payload);
}

function emitToChannel(channel, event, payload) {
  if(!ioInstance) return;
  ioInstance.to(channel).emit(event, payload);
}

module.exports = { init, emitToSite, emitToChannel };
