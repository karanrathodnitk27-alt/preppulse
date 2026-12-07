import { promises as fs } from 'fs';
import path from 'path';
import { connection, NextResponse } from 'next/server';
import { UserState } from '@/types';

const DATA_DIR = path.join(process.cwd(), '.data');
const STATE_FILE = path.join(DATA_DIR, 'user-state.json');
const REDIS_KEY = 'preppulse:user_state:v1';

let writeChain: Promise<void> = Promise.resolve();

function enqueueWrite(task: () => Promise<void>): Promise<void> {
  writeChain = writeChain.then(task, task);
  return writeChain;
}

function getRedisConfig(): { url: string; token: string } | null {
  const url = (
    process.env.UPSTASH_REDIS_REST_URL ||
    process.env.KV_REST_API_URL ||
    ''
  ).trim();
  const token = (
    process.env.UPSTASH_REDIS_REST_TOKEN ||
    process.env.KV_REST_API_TOKEN ||
    ''
  ).trim();
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ''), token };
}

async function readCloudState(cfg: {
  url: string;
  token: string;
}): Promise<UserState | null> {
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(['GET', REDIS_KEY]),
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Cloud sync GET failed (${res.status})`);
  }
  const data = (await res.json()) as { result?: string | null };
  if (!data.result) return null;
  return JSON.parse(data.result) as UserState;
}

async function writeCloudState(
  cfg: { url: string; token: string },
  state: UserState,
): Promise<void> {
  const res = await fetch(cfg.url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(['SET', REDIS_KEY, JSON.stringify(state)]),
    cache: 'no-store',
  });
  if (!res.ok) {
    throw new Error(`Cloud sync SET failed (${res.status})`);
  }
}

async function readLocalState(): Promise<UserState | null> {
  try {
    const raw = await fs.readFile(STATE_FILE, 'utf-8');
    return JSON.parse(raw) as UserState;
  } catch {
    return null;
  }
}

async function writeLocalState(state: UserState): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpFile = path.join(
    DATA_DIR,
    `user-state.${Date.now()}.${Math.random().toString(36).slice(2, 7)}.tmp.json`,
  );
  await fs.writeFile(tmpFile, JSON.stringify(state, null, 2), 'utf-8');
  await fs.rename(tmpFile, STATE_FILE);
}

function getTimeMs(iso?: string): number {
  if (!iso) return 0;
  const ms = Date.parse(iso);
  return Number.isNaN(ms) ? 0 : ms;
}

export async function GET() {
  await connection();
  const redis = getRedisConfig();

  try {
    const state = redis ? await readCloudState(redis) : await readLocalState();
    return NextResponse.json({
      state,
      backend: redis ? 'cloud' : 'local',
      syncedAt: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        state: null,
        backend: redis ? 'cloud' : 'local',
        error: err instanceof Error ? err.message : 'Sync read failed',
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  let body: { state?: UserState; force?: boolean };
  try {
    body = (await request.json()) as { state?: UserState; force?: boolean };
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  if (!body.state || typeof body.state.xp !== 'number') {
    return NextResponse.json({ error: 'Invalid UserState payload' }, { status: 400 });
  }

  const incoming: UserState = {
    ...body.state,
    updatedAt: body.state.updatedAt || new Date().toISOString(),
  };

  const redis = getRedisConfig();
  let savedState: UserState = incoming;

  try {
    if (redis) {
      const existing = await readCloudState(redis);
      if (!body.force && existing && getTimeMs(existing.updatedAt) > getTimeMs(incoming.updatedAt)) {
        savedState = existing;
      } else {
        await writeCloudState(redis, incoming);
        savedState = incoming;
      }
    } else {
      await enqueueWrite(async () => {
        const existing = await readLocalState();
        if (
          !body.force &&
          existing &&
          getTimeMs(existing.updatedAt) > getTimeMs(incoming.updatedAt)
        ) {
          savedState = existing;
          return;
        }
        await writeLocalState(incoming);
        savedState = incoming;
      });
    }

    return NextResponse.json({
      state: savedState,
      backend: redis ? 'cloud' : 'local',
      syncedAt: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: err instanceof Error ? err.message : 'Sync write failed',
        backend: redis ? 'cloud' : 'local',
      },
      { status: 500 },
    );
  }
}
