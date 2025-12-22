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

type PositionOption =
  | 'TOP'
  | 'BOTTOM'
  | 'BOTTOM_RIGHT'
  | 'TOP_LEFT'
  | 'TOP_RIGHT'
  | 'BOTTOM_LEFT'
  | 'LEFT_CENTER'
  | 'RIGHT_CENTER'
  | 'CENTER'
  | 'CENTER_LEFT'
  | 'CENTER_RIGHT'
  | 'FLOATING_TOP'
  | 'FLOATING_BOTTOM'
  | 'FLOATING_CENTER'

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

/* ------------------------------------------------------ */
/*               WIDGET PREVIEW COMPONENT                 */
/* ------------------------------------------------------ */

function DemoWidgetPreview({ widget }: { widget: WidgetDraft }) {
  const [currentTextIndex, setCurrentTextIndex] = useState(0)

  const ctaLabel = widget.text3 || 'Learn more'

  // TEXT ROTATION LOGIC (FIXED)
  useEffect(() => {
    const timers = [
      setTimeout(() => setCurrentTextIndex(0), 0),        // Show text1 instantly
      setTimeout(() => setCurrentTextIndex(1), 2000),     // Show text2 after 2s
      setTimeout(() => setCurrentTextIndex(2), 4000),     // Show text3 after 4s
    ]

    return () => timers.forEach(t => clearTimeout(t))
  }, [widget.text1, widget.text2, widget.text3])

  // CLEAN DISPLAY TEXT
  const getDisplayText = () => {
    if (currentTextIndex === 0) return widget.text1
    if (currentTextIndex === 1) return widget.text2
    return widget.text3
  }

  useEffect(() => {
    if (widget.durationSeconds <= 0) return

    const timers = [1000, 3000, 10000]

    if (currentTextIndex < 2) {
      const t = setTimeout(() => {
        setCurrentTextIndex(prev => prev + 1)
      }, timers[currentTextIndex])
      return () => clearTimeout(t)
    }
  }, [currentTextIndex, widget.durationSeconds])

  // ------------------- WIDGET UI BLOCKS -------------------
  const barWidget = (
     <div
      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-sm shadow-md"
      style={{ backgroundColor: widget.backgroundColor, color: widget.textColor }}
    >
      <div>
        <div className="font-semibold">{widget.name || 'Announcement'}</div>
        <div className="text-xs opacity-90">{getDisplayText()}</div>
      </div>

   
    </div>
  )

  const floatingWidget = (
   <div
      className="max-w-xs rounded-lg px-4 py-3 text-sm shadow-lg ring-1 ring-black/5"
      style={{ backgroundColor: widget.backgroundColor, color: widget.textColor }}
    >
      <div className="font-semibold mb-1">{widget.name || 'Promo'}</div>
      <div className="text-xs opacity-90 mb-1">{getDisplayText()}</div>

      {currentTextIndex === 2 && (
        <button
          className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 mt-2 text-[11px] font-medium backdrop-blur"
          type="button"
        >
          {ctaLabel}
        </button>
      )}
    </div>
  )

  // ------------------- RETURN PREVIEW -------------------
  return (
 <div className="relative min-h-[420px] overflow-hidden rounded-lg border bg-white">
      {/* Fake top bar */}
      <div className="flex items-center gap-2 border-b bg-gray-100 px-3 py-2 text-xs text-gray-600">
        <span className="inline-flex h-2 w-2 rounded-full bg-red-400" />
        <span className="inline-flex h-2 w-2 rounded-full bg-yellow-400" />
        <span className="inline-flex h-2 w-2 rounded-full bg-green-400" />
        <span className="ml-3 truncate">https://demo-preview.com</span>
      </div>

      <div className="relative h-full bg-gray-50 p-6 text-sm text-gray-700">
        {widget.position === 'TOP' && <div className="absolute top-0 left-0 right-0">{barWidget}</div>}
        {widget.position === 'BOTTOM' && <div className="absolute bottom-0 left-0 right-0">{barWidget}</div>}
        {widget.position === 'BOTTOM_RIGHT' && <div className="absolute bottom-4 right-4">{floatingWidget}</div>}
        {widget.position === 'TOP_LEFT' && <div className="absolute top-4 left-4">{floatingWidget}</div>}
        {widget.position === 'TOP_RIGHT' && <div className="absolute top-4 right-4">{floatingWidget}</div>}
        {widget.position === 'BOTTOM_LEFT' && <div className="absolute bottom-4 left-4">{floatingWidget}</div>}
        {widget.position === 'LEFT_CENTER' && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2">{floatingWidget}</div>
        )}
        {widget.position === 'RIGHT_CENTER' && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">{floatingWidget}</div>
        )}
        {widget.position === 'CENTER' && (
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            {floatingWidget}
          </div>
        )}
        {widget.position === 'CENTER_LEFT' && (
          <div className="absolute left-10 top-1/2 -translate-y-1/2">{floatingWidget}</div>
        )}
        {widget.position === 'CENTER_RIGHT' && (
          <div className="absolute right-10 top-1/2 -translate-y-1/2">{floatingWidget}</div>
        )}
        {widget.position === 'FLOATING_TOP' && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2">{floatingWidget}</div>
        )}
        {widget.position === 'FLOATING_BOTTOM' && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2">{floatingWidget}</div>
        )}
        {widget.position === 'FLOATING_CENTER' && (
          <div className="absolute inset-0 flex items-center justify-center">{floatingWidget}</div>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------ */
/*               MAIN PAGE COMPONENT                      */
/* ------------------------------------------------------ */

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
    textColor: '#FFFFFF'
  })

  // LOAD COMPANIES
  useEffect(() => {
    fetch('/api/companies')
      .then(res => res.json())
      .then(data => {
        const list = data.companies || []
        setCompanies(list)

        if (list.length === 1) {
          setDraft(prev => ({ ...prev, companyId: list[0].id }))
        }
      })
  }, [])

  function handleFieldChange<K extends keyof WidgetDraft>(key: K, value: WidgetDraft[K]) {
    setDraft(prev => ({ ...prev, [key]: value }))
  }

  function handleNext(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (!draft.companyId) return setError('Please select a company')
    if (!draft.name) return setError('Title required')
    if (!draft.text1 || !draft.text2 || !draft.text3) return setError('All text fields required')

    setStep(2)
  }

  async function handleCreate() {
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/widgets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft)
      })

      if (!res.ok) throw new Error('Failed to create widget')

      router.push('/widgets')
      router.refresh()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Create Widget <span className="ml-2 text-xs text-gray-500">Step {step} of 2</span>
        </CardTitle>
      </CardHeader>

      <CardContent>
        {error && <div className="mb-4 rounded bg-red-50 p-3 text-sm text-red-600">{error}</div>}

        {/* STEP 1 */}
        {step === 1 && (
          <form onSubmit={handleNext} className="space-y-4">
            <div className="space-y-2">
              <Label>Company</Label>
              <select
                className="w-full rounded border px-3 py-2"
                value={draft.companyId}
                onChange={e => handleFieldChange('companyId', e.target.value)}
              >
                <option value="">Select company</option>
                {companies.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={draft.name} onChange={e => handleFieldChange('name', e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>Text 1</Label>
              <Textarea value={draft.text1} onChange={e => handleFieldChange('text1', e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>Text 2</Label>
              <Textarea value={draft.text2} onChange={e => handleFieldChange('text2', e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>Text 3 (CTA)</Label>
              <Textarea value={draft.text3} onChange={e => handleFieldChange('text3', e.target.value)} />
            </div>

            <div className="space-y-2">
              <Label>Duration (seconds)</Label>
              <Input
                type="number"
                value={draft.durationSeconds}
                onChange={e => handleFieldChange('durationSeconds', Number(e.target.value))}
              />
            </div>

            <div className="space-y-2">
              <Label>Position</Label>
              <select
                className="w-full rounded border px-3 py-2"
                value={draft.position}
                onChange={e => handleFieldChange('position', e.target.value as PositionOption)}
              >
                <option value="TOP">Top</option>
                <option value="BOTTOM">Bottom</option>
                <option value="BOTTOM_RIGHT">Bottom Right</option>
                <option value="TOP_LEFT">Top Left</option>
                <option value="TOP_RIGHT">Top Right</option>
                <option value="BOTTOM_LEFT">Bottom Left</option>
                <option value="LEFT_CENTER">Left Center</option>
                <option value="RIGHT_CENTER">Right Center</option>
                <option value="CENTER">Center</option>
                <option value="CENTER_LEFT">Center Left</option>
                <option value="CENTER_RIGHT">Center Right</option>
                <option value="FLOATING_TOP">Floating Top</option>
                <option value="FLOATING_BOTTOM">Floating Bottom</option>
                <option value="FLOATING_CENTER">Floating Center</option>
              </select>
            </div>

            <div className="flex gap-4">
              <div className="flex items-center gap-1">
                <span className="text-xs">BG</span>
                <Input
                  type="color"
                  className="h-8 w-10 p-0"
                  value={draft.backgroundColor}
                  onChange={e => handleFieldChange('backgroundColor', e.target.value)}
                />
              </div>

              <div className="flex items-center gap-1">
                <span className="text-xs">Text</span>
                <Input
                  type="color"
                  className="h-8 w-10 p-0"
                  value={draft.textColor}
                  onChange={e => handleFieldChange('textColor', e.target.value)}
                />
              </div>
            </div>

            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={() => router.push('/widgets')} type="button">
                Cancel
              </Button>
              <Button type="submit">Next: Preview</Button>
            </div>
          </form>
        )}

        {/* STEP 2 */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="flex flex-col gap-4 md:flex-row">
              <div className="md:w-1/2 text-sm space-y-3">
                <h2 className="font-semibold text-base">Widget Summary</h2>
                <p>
                  <b>Company:</b> {companies.find(c => c.id === draft.companyId)?.name}
                </p>
                <p>
                  <b>Title:</b> {draft.name}
                </p>
                <p className="text-xs text-gray-600">
                  Position: {draft.position.replace('_', ' ')}
                </p>
              </div>

              <div className="md:w-1/2">
                <h2 className="font-semibold mb-2 text-base">Website Preview</h2>
                <DemoWidgetPreview widget={draft} />
              </div>
            </div>

            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setStep(1)}>
                Back
              </Button>
              <Button onClick={handleCreate} disabled={loading}>
                {loading ? 'Creating…' : 'Create Widget'}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
