'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/hooks/use-auth'

interface UserDetails {
  id: string
  email: string
  name: string | null
}

export default function EditUserPage({ params }: { params: { id: string } }) {
  const { isSuperAdmin } = useAuth()
  const router = useRouter()
  const [user, setUser] = useState<UserDetails | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      try {
        const res = await fetch('/api/users')
        const data = await res.json().catch(() => ({}))
        if (!cancelled && data.users) {
          const found = (data.users as any[]).find((u) => u.id === params.id)
          if (found) {
            setUser({ id: found.id, email: found.email, name: found.name ?? null })
          } else {
            setError('User not found')
          }
        }
      } catch (err: any) {
        if (!cancelled) setError(err.message || 'Failed to load user')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [params.id])

  if (!isSuperAdmin) {
    return <div className="text-sm text-muted-foreground">You do not have permission to edit users.</div>
  }

  function onChange(field: 'name' | 'email', value: string) {
    setUser((prev) => (prev ? { ...prev, [field]: value } : prev))
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!user) return
    setSaving(true)
    setError('')

    try {
      const res = await fetch(`/api/users/${user.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: user.name, email: user.email }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to save user')
      }

      router.push('/users')
      router.refresh()
    } catch (err: any) {
      setError(err.message || 'Failed to save user')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div>Loading user...</div>
  }

  if (!user) {
    return <div className="text-sm text-muted-foreground">User not found.</div>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit User</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="space-y-4">
          {error && (
            <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>
          )}

          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              value={user.name || ''}
              onChange={(e) => onChange('name', e.target.value)}
              disabled={saving}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={user.email}
              onChange={(e) => onChange('email', e.target.value)}
              disabled={saving}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => router.push('/users')}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
