
/**
 * Shared Auth Library for Genesys Cloud
 * Handles OAuth Client Credentials flow for horizonscope-cx2.
 */

let tokenCache: { token: string; expiresAt: number } | null = null;

export async function getGenesysToken() {
  // Use requested hardcoded credentials
  const CLIENT_ID = '86811fc2-d29b-49bc-964a-4519c51cce06';
  const CLIENT_SECRET = 'aFKakXuTWG3TmrlRCU6Tsf1pfUQ0ZZ8_iKteTXObrs0';
  const REGION = 'mec1.pure.cloud';

  // Check cache (with 1 minute buffer)
  if (tokenCache && Date.now() < tokenCache.expiresAt - 60000) {
    return tokenCache.token;
  }

  const authUrl = `https://login.${REGION}/oauth/token`;
  const authHeader = btoa(`${CLIENT_ID}:${CLIENT_SECRET}`);

  const response = await fetch(authUrl, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${authHeader}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Genesys OAuth Failed (${response.status}): ${errorBody}`);
  }

  const data = await response.json();
  
  tokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + (data.expires_in * 1000)
  };

  return tokenCache.token;
}
