import { resolveSkillAsset } from './lib/site'

type Env = { ASSETS: { fetch(request: Request): Promise<Response> } }

const worker = {
  fetch(request: Request, { ASSETS }: Env) {
    const markdown = resolveSkillAsset(new URL(request.url))
    return ASSETS.fetch(markdown ? new Request(markdown, request) : request)
  },
}

export default worker
