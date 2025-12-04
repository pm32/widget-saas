'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

interface CompanyOption {
  id: string
  name: string
}

type PositionOption = 'TOP' | 'BOTTOM' | 'BOTTOM_RIGHT'

interface WidgetDraft {
  companyId: string
  name: string
  text1: string
  text2: string
  text3: string
  durationSeconds: number
  position: PositionOption
  backgroundColor: string
  textColor: string
}

function DemoWidgetPreview({ widget }: { widget: WidgetDraft }) {
  const ctaLabel = widget.text3 || 'Learn more'

  const banner = (
    <div
      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-sm shadow-md"
      style={{
        backgroundColor: widget.backgroundColor,
        color: widget.textColor,
      }}
    >
      <div>
        <div className="font-semibold">{widget.name || 'Website announcement'}</div>
        <div className="text-xs opacity-90">{widget.text1 || 'Highlight your latest offer here.'}</div>
      </div>
      <button
        className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium backdrop-blur hover:bg-white/20"
        type="button"
      >
        {ctaLabel}
      </button>
    </div>
  )

  const floating = (
    <div
      className="max-w-xs rounded-lg px-4 py-3 text-sm shadow-lg ring-1 ring-black/5"
      style={{
        backgroundColor: widget.backgroundColor,
        color: widget.textColor,
      }}
    >
      <div className="font-semibold mb-1">{widget.name || 'On-page promo'}</div>
      <div className="text-xs opacity-90 mb-1">{widget.text1 || 'Short punchy line about your promo.'}</div>
      <div className="text-[11px] opacity-75 mb-3">{widget.text2 || 'Use this area for a bit more detail.'}</div>
      <button
        className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-[11px] font-medium backdrop-blur hover:bg-white/20"
        type="button"
      >
        {ctaLabel}
      </button>
    </div>
  )

  return (
    <div className="relative min-h-[420px] overflow-hidden rounded-lg border bg-white">
      {/* Fake website chrome */}
      <div className="flex items-center gap-2 border-b bg-gray-100 px-3 py-2 text-xs text-gray-600">
        <span className="inline-flex h-2 w-2 rounded-full bg-red-400" />
        <span className="inline-flex h-2 w-2 rounded-full bg-yellow-400" />
        <span className="inline-flex h-2 w-2 rounded-full bg-green-400" />
        <span className="ml-3 truncate">https://demo-site.example.com/landing</span>
      </div>

      {/* Fake page content */}
      <div className="relative h-full bg-gray-50 p-6 text-sm text-gray-700">
        <div className="mb-6">
          <div className="mb-2 h-6 w-40 rounded bg-gray-200" />
          <div className="mb-1 h-4 w-64 rounded bg-gray-200" />
          <div className="mb-1 h-4 w-52 rounded bg-gray-200" />
        </div>
        <div className="space-y-2 text-xs text-gray-500">
          <div className="h-3 w-full rounded bg-gray-100" />
          <div className="h-3 w-11/12 rounded bg-gray-100" />
          <div className="h-3 w-10/12 rounded bg-gray-100" />
          <div className="h-3 w-9/12 rounded bg-gray-100" />
        </div>

        {/* Widget placement */}
        {widget.position === 'TOP' && (
          <div className="absolute left-0 right-0 top-0 z-20">{banner}</div>
        )}

        {widget.position === 'BOTTOM' && (
          <div className="absolute bottom-0 left-0 right-0 z-20">{banner}</div>
        )}

        {widget.position === 'BOTTOM_RIGHT' && (
          <div className="absolute bottom-4 right-4 z-20">{floating}</div>
        )}
      </div>
    </div>
  )
}

export default function NewWidgetPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [companies, setCompanies] = useState<CompanyOption[]>([])
  const [step, setStep] = useState<1 | 2>(1)
  const [draft, setDraft] = useState<WidgetDraft>({
    companyId: '',
    name: '',
    text1: '',
    text2: '',
    text3: '',
    durationSeconds: 0,
    position: 'TOP',
    backgroundColor: '#3B82F6',
    textColor: '#FFFFFF',
  })

  useEffect(() => {
    fetch('/api/companies')
      .then((res) => res.json())
      .then((data) => {
        const list: CompanyOption[] = data.companies || []
        setCompanies(list)
        if (list.length === 1) {
          setDraft((prev) => ({ ...prev, companyId: list[0].id }))
        }
      })
      .catch(() => {})
  }, [])

  function handleFieldChange<K extends keyof WidgetDraft>(key: K, value: WidgetDraft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }))
  }

  async function handleCreate() {
    setLoading(true)
    setError('')

    if (!draft.companyId) {
      setError('Please select a company')
      setLoading(false)
      return
    }

    try {
      const res = await fetch('/api/widgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to create widget')
      }

      router.push('/widgets')
      router.refresh()
    } catch (err: any) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  function handleNext(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    if (!draft.companyId) {
      setError('Please select a company')
      return
    }
    if (!draft.name.trim()) {
      setError('Title is required')
      return
    }
    if (!draft.text1.trim() || !draft.text2.trim() || !draft.text3.trim()) {
      setError('All text fields are required')
      return
    }

    setStep(2)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Create Widget
          <span className="ml-2 text-xs font-normal text-gray-500">
            Step {step} of 2
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>
        )}

        {step === 1 && (
          <form onSubmit={handleNext} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="company">Company</Label>
              <select
                id="company"
                name="company"
                className="block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                value={draft.companyId}
                onChange={(e) => handleFieldChange('companyId', e.target.value)}
                disabled={loading || companies.length === 0}
              >
                <option value="">Select company</option>
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="name">Title</Label>
              <Input
                id="name"
                name="name"
                required
                placeholder="Widget title"
                value={draft.name}
                onChange={(e) => handleFieldChange('name', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="text1">Text 1</Label>
              <Textarea
                id="text1"
                name="text1"
                rows={3}
                required
                value={draft.text1}
                onChange={(e) => handleFieldChange('text1', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="text2">Text 2</Label>
              <Textarea
                id="text2"
                name="text2"
                rows={3}
                required
                value={draft.text2}
                onChange={(e) => handleFieldChange('text2', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="text3">Text 3</Label>
              <Textarea
                id="text3"
                name="text3"
                rows={3}
                required
                value={draft.text3}
                onChange={(e) => handleFieldChange('text3', e.target.value)}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="durationSeconds">Duration (seconds)</Label>
                <Input
                  id="durationSeconds"
                  name="durationSeconds"
                  type="number"
                  min={0}
                  value={draft.durationSeconds}
                  onChange={(e) =>
                    handleFieldChange('durationSeconds', Number(e.target.value) || 0)
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="position">Position</Label>
                <select
                  id="position"
                  className="block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  value={draft.position}
                  onChange={(e) =>
                    handleFieldChange('position', e.target.value as PositionOption)
                  }
                >
                  <option value="TOP">Top bar</option>
                  <option value="BOTTOM">Bottom bar</option>
                  <option value="BOTTOM_RIGHT">Bottom right card</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Colors</Label>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-xs">
                    <span>BG</span>
                    <Input
                      type="color"
                      className="h-8 w-10 cursor-pointer p-0"
                      value={draft.backgroundColor}
                      onChange={(e) => handleFieldChange('backgroundColor', e.target.value)}
                    />
                  </div>
                  <div className="flex items-center gap-1 text-xs">
                    <span>Text</span>
                    <Input
                      type="color"
                      className="h-8 w-10 cursor-pointer p-0"
                      value={draft.textColor}
                      onChange={(e) => handleFieldChange('textColor', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between gap-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/widgets')}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                Next: Preview
              </Button>
            </div>
          </form>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="flex flex-col gap-4 md:flex-row">
              <div className="md:w-1/2 space-y-3 text-sm">
                <h2 className="text-base font-semibold">Widget summary</h2>
                <p>
                  <span className="font-medium">Company:</span>{' '}
                  {companies.find((c) => c.id === draft.companyId)?.name || 'N/A'}
                </p>
                <p>
                  <span className="font-medium">Title:</span> {draft.name}
                </p>
                <p className="text-xs text-gray-600">
                  Position: {draft.position.replace('_', ' ').toLowerCase()}
                </p>
              </div>
              <div className="md:w-1/2">
                <h2 className="mb-2 text-base font-semibold">Website preview</h2>
                <DemoWidgetPreview widget={draft} />
              </div>
            </div>

            <div className="flex justify-between gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStep(1)}
                disabled={loading}
              >
                Back
              </Button>
              <Button type="button" onClick={handleCreate} disabled={loading}>
                {loading ? 'Creating...' : 'Create Widget'}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
