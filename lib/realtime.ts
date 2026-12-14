type Fn = (data: string) => void;
// เก็บไว้ที่ globalThis เพื่อให้ Server Action กับ route stream ใช้ตัวเดียวกัน
const g = globalThis as unknown as { subs?: Map<number, Set<Fn>> };
const subs = (g.subs ??= new Map<number, Set<Fn>>());

export function subscribe(userId: number, fn: Fn) {
  if (!subs.has(userId)) subs.set(userId, new Set());
  subs.get(userId)!.add(fn);
  return () => {
    subs.get(userId)?.delete(fn);
    if (!subs.get(userId)?.size) subs.delete(userId);
  };
}
export function publish(userId: number, data: unknown) {
  subs.get(userId)?.forEach((fn: Fn) => fn(JSON.stringify(data)));
}
