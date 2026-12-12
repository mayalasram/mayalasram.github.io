export const newId = () => crypto.randomUUID();
export async function digest(value) {
 return new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value)));
}
