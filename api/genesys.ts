
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getGenesysToken } from './_lib/genesysAuth';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const REGION = 'mec1.pure.cloud';
  const { path } = req.query;

  if (!path) {
    return res.status(400).json({ error: 'Missing path' });
  }

  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const token = await getGenesysToken();
    const targetUrl = `https://api.${REGION}${decodeURIComponent(path as string)}`;

    const fetchOptions: RequestInit = {
      method: req.method,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      }
    };

    if (req.method === 'POST' && req.body) {
      fetchOptions.body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    }

    const response = await fetch(targetUrl, fetchOptions);
    const data = await response.json();

    return res.status(response.status).json(data);
  } catch (error: any) {
    return res.status(500).json({ error: 'Bridge Failure', details: error.message });
  }
}
