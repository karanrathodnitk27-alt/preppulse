import os from 'os';
import { connection, NextResponse } from 'next/server';

function getLanIpv4Addresses(): string[] {
  const interfaces = os.networkInterfaces();
  const addresses: string[] = [];

  for (const entries of Object.values(interfaces)) {
    if (!entries) continue;
    for (const info of entries) {
      if (info.family === 'IPv4' && !info.internal) {
        addresses.push(info.address);
      }
    }
  }
  return addresses;
}

export async function GET() {
  await connection();
  const aiEnabled = Boolean(process.env.GEMINI_API_KEY?.trim());
  const cloudSyncEnabled = Boolean(
    (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL)?.trim() &&
      (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN)?.trim(),
  );
  const lanIps = getLanIpv4Addresses();
  return NextResponse.json({ aiEnabled, cloudSyncEnabled, lanIps });
}
