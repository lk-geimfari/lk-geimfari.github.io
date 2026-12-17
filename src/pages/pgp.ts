import key from '../../public/k/pgp.pub?raw'

export const GET = () => new Response(key)
