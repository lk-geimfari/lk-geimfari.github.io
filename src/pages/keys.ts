import ed25519 from '../../public/k/ed.pub?raw'
import rsa from '../../public/k/rsa.pub?raw'

export const GET = () => new Response(`${ed25519.trimEnd()}\n${rsa.trimEnd()}\n`)
