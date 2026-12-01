declare module 'node:fs' {
  export function existsSync(path: string): boolean;
  export function createReadStream(path: string): { pipe(dest: unknown): void };
}

declare module 'node:path' {
  export function join(...paths: string[]): string;
  export function resolve(...paths: string[]): string;
  export function basename(path: string): string;
}
