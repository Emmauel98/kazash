// src/utils.ts
export function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function safeParse(value: any) {
  try {
    return JSON.parse(value.toString());
  } catch {
    return null;
  }
}
