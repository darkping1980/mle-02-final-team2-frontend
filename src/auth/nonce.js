// Google ID 토큰 재사용을 막는 nonce.
// Google 에는 해시를, Supabase 에는 원본을 넘기면 Supabase 가 둘이 짝인지 확인한다.
// crypto.subtle 은 https 또는 localhost 에서만 동작한다.
export async function createNonce() {
  const raw = toHex(crypto.getRandomValues(new Uint8Array(32)))
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw))
  return { raw, hashed: toHex(new Uint8Array(digest)) }
}

function toHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}
