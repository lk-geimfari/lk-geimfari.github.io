import key from '../../public/k/rsa.pub?raw'

export const GET = () => new Response(key)
