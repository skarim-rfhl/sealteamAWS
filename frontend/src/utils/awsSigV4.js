/**
 * @file awsSigV4.js - AWS Signature Version 4 signing for API Gateway requests
 * @purpose Sign HTTP requests for AWS API Gateway authentication
 * 
 * Lightweight implementation of AWS SigV4 signing for browser use.
 * Based on AWS Signature Version 4 signing process.
 */

/**
 * Create AWS Signature Version 4 signature for API Gateway requests
 * @param {string} method - HTTP method (GET, POST, etc.)
 * @param {string} url - Full URL
 * @param {Object} headers - Request headers
 * @param {string} body - Request body (stringified)
 * @param {string} accessKeyId - AWS access key ID
 * @param {string} secretAccessKey - AWS secret access key
 * @param {string} sessionToken - AWS session token (optional, for temporary credentials)
 * @param {string} region - AWS region (default: us-east-1)
 * @returns {Object} Signed headers with Authorization header
 */
export function signRequest(method, url, headers = {}, body = '', accessKeyId, secretAccessKey, sessionToken = null, region = 'us-east-1') {
  const urlObj = new URL(url);
  const host = urlObj.hostname;
  const path = urlObj.pathname + urlObj.search;
  const service = 'execute-api';
  const algorithm = 'AWS4-HMAC-SHA256';
  
  // Get current time
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:\-]|\.\d{3}/g, '').slice(0, 15) + 'Z';
  const dateStamp = amzDate.slice(0, 8);
  
  // Prepare headers
  const signedHeaders = ['host', 'x-amz-date'];
  if (body && body.length > 0) {
    signedHeaders.push('content-type');
  }
  if (sessionToken) {
    signedHeaders.push('x-amz-security-token');
  }
  signedHeaders.sort();
  
  // Canonical headers
  let canonicalHeaders = `host:${host}\n`;
  canonicalHeaders += `x-amz-date:${amzDate}\n`;
  if (body && body.length > 0 && headers['content-type']) {
    canonicalHeaders += `content-type:${headers['content-type']}\n`;
  }
  if (sessionToken) {
    canonicalHeaders += `x-amz-security-token:${sessionToken}\n`;
  }
  
  // Signed headers string
  const signedHeadersString = signedHeaders.join(';');
  
  // Payload hash
  const payloadHash = sha256(body || '');
  
  // Canonical request
  const canonicalRequest = [
    method,
    path,
    '', // query string (already in path)
    canonicalHeaders,
    signedHeadersString,
    payloadHash
  ].join('\n');
  
  // String to sign
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const stringToSign = [
    algorithm,
    amzDate,
    credentialScope,
    sha256(canonicalRequest)
  ].join('\n');
  
  // Calculate signature
  const kDate = hmacSha256('AWS4' + secretAccessKey, dateStamp);
  const kRegion = hmacSha256(kDate, region);
  const kService = hmacSha256(kRegion, service);
  const kSigning = hmacSha256(kService, 'aws4_request');
  const signature = hmacSha256(kSigning, stringToSign);
  
  // Authorization header
  const authorization = `${algorithm} Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeadersString}, Signature=${signature}`;
  
  // Return signed headers
  const signedHeadersObj = {
    ...headers,
    'x-amz-date': amzDate,
    'Authorization': authorization
  };
  
  if (sessionToken) {
    signedHeadersObj['x-amz-security-token'] = sessionToken;
  }
  
  return signedHeadersObj;
}

/**
 * SHA-256 hash function using Web Crypto API
 * @param {string} message - Message to hash
 * @returns {string} Hex-encoded hash
 */
async function sha256(message) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

/**
 * HMAC-SHA256 using Web Crypto API
 * @param {string} key - Key (as string or ArrayBuffer)
 * @param {string} message - Message to sign
 * @returns {string} Hex-encoded HMAC
 */
async function hmacSha256(key, message) {
  const keyBuffer = typeof key === 'string' ? new TextEncoder().encode(key) : key;
  const messageBuffer = new TextEncoder().encode(message);
  
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyBuffer,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  
  const signature = await crypto.subtle.sign('HMAC', cryptoKey, messageBuffer);
  const hashArray = Array.from(new Uint8Array(signature));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Make functions synchronous-compatible by using a simple implementation
// For browser compatibility, we'll use a simpler approach with crypto.subtle

// Synchronous SHA-256 (fallback - not cryptographically secure but works for demo)
function sha256Sync(message) {
  // This is a simplified version - for production, use async crypto.subtle
  // For hackathon demo, we'll need to make the signing async
  throw new Error('Use signRequestAsync for browser compatibility');
}

// Synchronous HMAC-SHA256 (fallback)
function hmacSha256Sync(key, message) {
  throw new Error('Use signRequestAsync for browser compatibility');
}

/**
 * Async version of signRequest that works with Web Crypto API
 */
export async function signRequestAsync(method, url, headers = {}, body = '', accessKeyId, secretAccessKey, sessionToken = null, region = 'us-east-1') {
  const urlObj = new URL(url);
  const host = urlObj.hostname;
  const path = urlObj.pathname + urlObj.search;
  const service = 'execute-api';
  const algorithm = 'AWS4-HMAC-SHA256';
  
  // Get current time
  const now = new Date();
  const amzDate = now.toISOString().replace(/[:\-]|\.\d{3}/g, '').slice(0, 15) + 'Z';
  const dateStamp = amzDate.slice(0, 8);
  
  // Prepare headers
  const signedHeaders = ['host', 'x-amz-date'];
  if (body && body.length > 0) {
    signedHeaders.push('content-type');
  }
  if (sessionToken) {
    signedHeaders.push('x-amz-security-token');
  }
  signedHeaders.sort();
  
  // Canonical headers
  let canonicalHeaders = `host:${host}\n`;
  canonicalHeaders += `x-amz-date:${amzDate}\n`;
  if (body && body.length > 0 && headers['content-type']) {
    canonicalHeaders += `content-type:${headers['content-type']}\n`;
  }
  if (sessionToken) {
    canonicalHeaders += `x-amz-security-token:${sessionToken}\n`;
  }
  
  // Signed headers string
  const signedHeadersString = signedHeaders.join(';');
  
  // Payload hash
  const payloadHash = await sha256(body || '');
  
  // Canonical request
  const canonicalRequest = [
    method,
    path,
    '', // query string (already in path)
    canonicalHeaders,
    signedHeadersString,
    payloadHash
  ].join('\n');
  
  // String to sign
  const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`;
  const canonicalRequestHash = await sha256(canonicalRequest);
  const stringToSign = [
    algorithm,
    amzDate,
    credentialScope,
    canonicalRequestHash
  ].join('\n');
  
  // Calculate signature (HMAC chain - each step uses the previous result as bytes)
  const kDate = await hmacSha256Bytes('AWS4' + secretAccessKey, dateStamp);
  const kRegion = await hmacSha256Bytes(kDate, region);
  const kService = await hmacSha256Bytes(kRegion, service);
  const kSigning = await hmacSha256Bytes(kService, 'aws4_request');
  const signature = await hmacSha256Bytes(kSigning, stringToSign);
  const signatureHex = Array.from(new Uint8Array(signature))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
  
  // Authorization header
  const authorization = `${algorithm} Credential=${accessKeyId}/${credentialScope}, SignedHeaders=${signedHeadersString}, Signature=${signatureHex}`;
  
  // Return signed headers
  const signedHeadersObj = {
    ...headers,
    'x-amz-date': amzDate,
    'Authorization': authorization
  };
  
  if (sessionToken) {
    signedHeadersObj['x-amz-security-token'] = sessionToken;
  }
  
  return signedHeadersObj;
}

/**
 * HMAC-SHA256 that returns ArrayBuffer (for chaining)
 */
async function hmacSha256Bytes(key, message) {
  const keyBuffer = typeof key === 'string' ? new TextEncoder().encode(key) : key;
  const messageBuffer = new TextEncoder().encode(message);
  
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyBuffer,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  
  return await crypto.subtle.sign('HMAC', cryptoKey, messageBuffer);
}

