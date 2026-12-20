import { type NextRequest, NextResponse } from 'next/server'
import { resolveSkillAsset } from './lib/site'

export const config = { matcher: '/skill' }

export default function proxy(request: NextRequest) {
  const markdown = resolveSkillAsset(new URL(request.url))
  if (markdown) return NextResponse.rewrite(markdown)
}
