const crypto = require('crypto');
const SECRET = process.env.QR_HMAC_SECRET || "qr_default_secret";

function base64url(buf) {
  return buf.toString('base64').replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}

function signTableToken(siteId, tableId, expiresInSec = 60*60*24*365) {
  const expires = Math.floor(Date.now()/1000) + expiresInSec;
  const payload = `${siteId}|${tableId}|${expires}`;
  const sig = crypto.createHmac('sha256', SECRET).update(payload).digest();
  return `${Buffer.from(payload).toString('base64')}|${base64url(sig)}`;
}

function verifyTableToken(token) {
  try {
    const parts = token.split('|');
    if(parts.length !== 2) return null;
    const payloadB64 = parts[0];
    const sigProvided = parts[1];
    const payload = Buffer.from(payloadB64,'base64').toString('utf8');
    const expectedSig = base64url(crypto.createHmac('sha256', SECRET).update(payload).digest());
    if(expectedSig !== sigProvided) return null;
    const [siteId, tableId, expires] = payload.split('|');
    if(Number(expires) < Math.floor(Date.now()/1000)) return null;
    return { siteId, tableId };
  } catch(err) {
    return null;
  }
}

module.exports = { signTableToken, verifyTableToken };
