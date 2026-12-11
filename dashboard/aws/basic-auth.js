// CloudFront Function (runtime cloudfront-js-2.0), viewer request.
// Asks for a user name and password before serving any page of the dashboard.
//
// Deploying: replace EXPECTED_SHA256 with the SHA-256 (hex) of "username:password", for example
//   printf '%s' 'manish:the-password' | shasum -a 256
// and publish the function in CloudFront. NEVER commit the real hash or password to this repo: keep this file
// as the template, and keep the password in Manish's password manager.
import crypto from 'crypto';

const EXPECTED_SHA256 = 'REPLACE_WITH_SHA256_OF_USER_COLON_PASSWORD';

function deny() {
  return {
    statusCode: 401,
    statusDescription: 'Unauthorized',
    headers: { 'www-authenticate': { value: 'Basic realm="agent-hq", charset="UTF-8"' } },
  };
}

function handler(event) {
  const request = event.request;
  const auth = request.headers.authorization;
  if (!auth || auth.value.indexOf('Basic ') !== 0) return deny();
  let decoded;
  try {
    decoded = Buffer.from(auth.value.slice(6), 'base64').toString('utf8');
  } catch (e) {
    return deny();
  }
  const hash = crypto.createHash('sha256').update(decoded).digest('hex');
  if (hash !== EXPECTED_SHA256) return deny();
  // Serve index.html for "/" and for folder paths.
  if (request.uri.endsWith('/')) request.uri += 'index.html';
  return request;
}
