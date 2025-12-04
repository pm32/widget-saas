'use client'

import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/hooks/use-auth'

interface WidgetListItem {
  id: string
  name: string
  status: string
  type: string
  createdAt: string
  company?: {
    id: string
    name: string
  }
}

interface CompanyOption {
  id: string
  name: string
}

export default function WidgetsPage() {
  const { isAuthenticated, isLoading } = useAuth()
  const router = useRouter()
  const [widgets, setWidgets] = useState<WidgetListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [companies, setCompanies] = useState<CompanyOption[]>([])
  const [search, setSearch] = useState('')
  const [companyFilter, setCompanyFilter] = useState('')
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push('/login')
      return
    }

    if (!isLoading && isAuthenticated) {
      Promise.all([
        fetch('/api/widgets').then((res) => res.json()),
        fetch('/api/companies').then((res) => res.json()),
      ])
        .then(([widgetsData, companiesData]) => {
          setWidgets(widgetsData.widgets || [])
          setCompanies(companiesData.companies || [])
        })
        .catch((err) => {
          setError(err.message || 'Failed to load widgets')
        })
        .finally(() => setLoading(false))
    }
  }, [isAuthenticated, isLoading, router])

  async function toggleStatus(w: WidgetListItem) {
    if (updatingId) return

    let nextStatus: string
    if (w.status === 'DRAFT') nextStatus = 'ACTIVE'
    else if (w.status === 'ACTIVE') nextStatus = 'PAUSED'
    else if (w.status === 'PAUSED') nextStatus = 'ACTIVE'
    else nextStatus = 'ACTIVE'

    setUpdatingId(w.id)

    try {
      const res = await fetch(`/api/widgets/${w.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to update status')
      }

      setWidgets((prev) =>
        prev.map((widget) => (widget.id === w.id ? { ...widget, status: nextStatus } : widget)),
      )
    } catch (err: any) {
      setError(err.message || 'Failed to update status')
    } finally {
      setUpdatingId(null)
    }
  }

  async function deleteWidget(w: WidgetListItem) {
    if (updatingId) return

    setUpdatingId(w.id)

    try {
      const res = await fetch(`/api/widgets/${w.id}`, {
        method: 'DELETE',
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to delete widget')
      }

      setWidgets((prev) => prev.filter((widget) => widget.id !== w.id))
    } catch (err: any) {
      setError(err.message || 'Failed to delete widget')
    } finally {
      setUpdatingId(null)
    }
  }

  const filteredWidgets = useMemo(() => {
    return widgets.filter((w) => {
      const matchesSearch =
        !search || w.name.toLowerCase().includes(search.toLowerCase())

      const matchesCompany =
        !companyFilter || w.company?.id === companyFilter

      return matchesSearch && matchesCompany
    })
  }, [widgets, search, companyFilter])

  if (loading) {
    return <div>Loading widgets...</div>
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Widgets</h1>
        <div className="flex flex-1 flex-col gap-3 md:flex-row md:items-center md:justify-end">
          <div className="flex flex-1 items-center gap-2">
            <Input
              placeholder="Search widgets..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full md:max-w-xs"
            />
            <select
              className="w-40 rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={companyFilter}
              onChange={(e) => setCompanyFilter(e.target.value)}
            >
              <option value="">All companies</option>
              {companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <Link href="/widgets/new" className="self-end md:self-auto">
            <Button>Create Widget</Button>
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>
      )}

      {filteredWidgets.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-gray-600">
            <p className="mb-4">No widgets match your filters.</p>
            <Link href="/widgets/new">
              <Button size="sm">Create your first widget</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">All widgets</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="border-b bg-gray-50 text-left text-xs font-semibold uppercase text-gray-500">
                  <tr>
                    <th className="px-3 py-2">Name</th>
                    <th className="px-3 py-2">Type</th>
                    <th className="px-3 py-2">Status</th>
                    <th className="px-3 py-2">Created</th>
                    <th className="px-3 py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredWidgets.map((w) => (
                    <tr
                      key={w.id}
                      className="border-b last:border-b-0 hover:bg-gray-50/80 transition-colors"
                    >
                      <td className="px-3 py-2 font-medium">
                        <div>{w.name}</div>
                        {w.company && (
                          <div className="text-xs text-gray-500">{w.company.name}</div>
                        )}
                      </td>
                      <td className="px-3 py-2 text-gray-600 text-xs md:text-sm">{w.type}</td>
                      <td className="px-3 py-2">
                        <button
                          type="button"
                          onClick={() => toggleStatus(w)}
                          disabled={updatingId === w.id}
                          className="cursor-pointer disabled:cursor-not-allowed"
                        >
                          <span className="inline-flex rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-gray-700 disabled:opacity-60">
                            {w.status}
                          </span>
                        </button>
                      </td>
                      <td className="px-3 py-2 text-gray-600 text-xs md:text-sm">
                        {new Date(w.createdAt).toLocaleString()}
                      </td>
                      <td className="px-3 py-2 text-right space-x-2">
                        <Button
                          asChild
                          size="sm"
                          variant="outline"
                          disabled={updatingId === w.id}
                        >
                          <Link href={`/widgets/${w.id}`}>Edit</Link>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={updatingId === w.id}
                          onClick={() => deleteWidget(w)}
                        >
                          Delete
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
