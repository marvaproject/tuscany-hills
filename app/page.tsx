// "/" is always redirected by proxy.ts (unauthenticated -> /login,
// authenticated -> the role dashboard), so this page never renders.
// Keep it a neutral static page: calling redirect() here breaks Next 16
// prerender/instant validation with a NEXT_REDIRECT error.
export default function Home() {
  return null;
}
