import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'

import { prisma } from '@/lib/prisma'
import { authOptions } from '@/lib/auth'

// GET /api/widgets/[id] - fetch full widget data for editing
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const widget = await prisma.widget.findUnique({
    where: { id },
  })

  if (!widget) {
    return NextResponse.json({ error: 'Widget not found' }, { status: 404 })
  }

  const content = (widget.content || {}) as any
  const style = (widget.style || {}) as any

  return NextResponse.json(
    {
      widget: {
        id: widget.id,
        companyId: widget.companyId,
        name: widget.name,
        status: widget.status,
        position: widget.position,
        durationSeconds: widget.autoHideSeconds ?? 0,
        text1: content.headline ?? '',
        text2: content.body ?? '',
        text3: content.closeText ?? '',
        backgroundColor: style.backgroundColor ?? '#3B82F6',
        textColor: style.textColor ?? '#FFFFFF',
      },
    },
    { status: 200 },
  )
}

// PATCH /api/widgets/[id] - update widget fields (status, title/texts, style, position, duration)
export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const currentUser = await prisma.user.findUnique({
    where: { email: session.user.email },
  })

  if (!currentUser) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  const body = await request.json().catch(() => null)

  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Invalid body' }, { status: 400 })
  }

  const data: any = {}

  // Optional status update (used from list page)
  if (typeof body.status === 'string') {
    if (!['DRAFT', 'ACTIVE', 'PAUSED'].includes(body.status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }
    data.status = body.status
  }

  // Edits coming from the form (title + 3 texts + duration + styling + position)
  if (typeof body.name === 'string') {
    data.name = body.name
  }

  const content: any = {}
  if (typeof body.text1 === 'string') content.headline = body.text1
  if (typeof body.text2 === 'string') content.body = body.text2
  if (typeof body.text3 === 'string') content.closeText = body.text3

  if (Object.keys(content).length > 0) {
    data.content = content
  }

  const style: any = {}
  if (typeof body.backgroundColor === 'string') style.backgroundColor = body.backgroundColor
  if (typeof body.textColor === 'string') style.textColor = body.textColor

  if (Object.keys(style).length > 0) {
    data.style = style
  }

  if (typeof body.position === 'string') {
    data.position = body.position
  }

  if (body.durationSeconds !== undefined) {
    const durationSeconds = Number.isFinite(body.durationSeconds)
      ? Number(body.durationSeconds)
      : 0
    data.autoHideSeconds = durationSeconds || null
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: 'Nothing to update' }, { status: 400 })
  }

  const updated = await prisma.widget.update({
    where: { id },
    data,
  })

  return NextResponse.json(
    {
      id: updated.id,
      status: updated.status,
    },
    { status: 200 },
  )
}

// DELETE /api/widgets/[id] - hard delete widget
export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const currentUser = await prisma.user.findUnique({
    where: { email: session.user.email },
  })

  if (!currentUser) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  // For now, allow any authenticated user to delete widgets they can see; you can tighten this later.
  await prisma.widget.delete({ where: { id } })

  return NextResponse.json({ success: true }, { status: 200 })
}
