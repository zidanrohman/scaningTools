import { prisma } from "./prisma";

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS_PER_USER = 5; // per username + IP
const MAX_FAILS_PER_IP = 20; // semua username dari satu IP

const userKey = (username: string, ip: string) => `u:${username}|${ip}`;
const ipKey = (ip: string) => `ip:${ip}`;

export function clientIpFrom(h: Headers): string {
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

export async function isRateLimited(username: string, ip: string): Promise<boolean> {
  const since = new Date(Date.now() - WINDOW_MS);
  const [byUser, byIp] = await Promise.all([
    prisma.loginAttempt.count({ where: { key: userKey(username, ip), success: false, createdAt: { gte: since } } }),
    prisma.loginAttempt.count({ where: { key: ipKey(ip), success: false, createdAt: { gte: since } } }),
  ]);
  return byUser >= MAX_FAILS_PER_USER || byIp >= MAX_FAILS_PER_IP;
}

export async function recordLoginResult(username: string, ip: string, success: boolean): Promise<void> {
  if (success) {
    await prisma.loginAttempt.deleteMany({ where: { key: userKey(username, ip) } });
    return;
  }
  await prisma.loginAttempt.createMany({
    data: [
      { key: userKey(username, ip), success: false },
      { key: ipKey(ip), success: false },
    ],
  });
  // bersihkan data lama
  await prisma.loginAttempt.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 24 * 3600_000) } } });
}
