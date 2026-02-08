
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getGenesysToken } from '../_lib/genesysAuth';

/**
 * Genesys User Proxy
 * URL: /api/genesys/users
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const REGION = process.env.GENESYS_REGION || 'mec1.pure.cloud';

  try {
    const token = await getGenesysToken();
    const response = await fetch(`https://api.${REGION}/api/v2/users`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json'
      }
    });
    
    const data = await response.json();
    return res.status(response.status).json(data);
  } catch (error: any) {
    return res.status(500).json({ error: 'User bridge failed', details: error.message });
  }
}
