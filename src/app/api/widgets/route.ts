import { NextResponse } from 'next/server'

import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

// GET /api/widgets - list widgets for the current user's companies
export async function GET() {
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    return NextResponse.json({ widgets: [] }, { status: 200 })
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { memberships: true },
  })

  if (!user) {
    return NextResponse.json({ widgets: [] }, { status: 200 })
  }

  const whereClause =
    user.globalRole === 'SUPERADMIN'
      ? {}
      : {
          companyId: {
            in: user.memberships.map((m: { companyId: string }) => m.companyId),
          },
        }

  const widgets = await prisma.widget.findMany({
    where: whereClause,
    orderBy: { createdAt: 'desc' },
    include: {
      company: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  })

  return NextResponse.json({ widgets })
}

// POST /api/widgets - create a simple widget (title + 3 texts + duration)
// POST /api/widgets - create a simple widget (title + 3 texts + duration)
export async function POST(request: Request) {
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json().catch(() => null)

  if (!body || !body.name || !body.text1 || !body.text2 || !body.text3 || !body.companyId) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    include: { memberships: true },
  })

  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 })
  }

  // For non-superadmin users, check membership
  if (user.globalRole !== 'SUPERADMIN') {
    const membership = user.memberships.find(
      (m) => m.companyId === body.companyId,
    )
    
    if (!membership) {
      return NextResponse.json(
        { error: 'User is not a member of the selected company' },
        { status: 400 },
      )
    }
  }

  // Verify the company exists for both superadmin and regular users
  const company = await prisma.company.findUnique({
    where: { id: body.companyId },
  })

  if (!company) {
    return NextResponse.json(
      { error: 'Company not found' },
      { status: 404 },
    )
  }

  const durationSeconds = Number.isFinite(body.durationSeconds)
    ? Number(body.durationSeconds)
    : 0

  // Use body.companyId directly, not membership.companyId
  const widget = await prisma.widget.create({
    data: {
      name: body.name,
      type: 'ANNOUNCEMENT_BAR',
      status: 'DRAFT',
      companyId: body.companyId, // ✅ Use the provided companyId
      createdById: user.id,
      content: {
        headline: body.text1,
        body: body.text2,
        closeText: body.text3,
      },
      style: {
        backgroundColor: body.backgroundColor || '#3B82F6',
        textColor: body.textColor || '#FFFFFF',
      },
      position: body.position || 'TOP',
      dismissible: true,
      autoHideSeconds: durationSeconds || null,
      displayRules: {
        frequency: 'always',
        delay: 0,
      },
      timezone: 'UTC',
    },
  })

  return NextResponse.json({ widget }, { status: 201 })
}