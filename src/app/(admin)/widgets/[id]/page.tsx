"use client"

import React, { useEffect, useState } from "react"
import { useRouter } from "next/navigation"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/hooks/use-auth"

type PositionOption =
  | "TOP"
  | "BOTTOM"
  | "BOTTOM_RIGHT"
  | "TOP_LEFT"
  | "TOP_RIGHT"
  | "BOTTOM_LEFT"
  | "LEFT_CENTER"
  | "RIGHT_CENTER"
  | "CENTER"
  | "CENTER_LEFT"
  | "CENTER_RIGHT"
  | "FLOATING_TOP"
  | "FLOATING_BOTTOM"
  | "FLOATING_CENTER"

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
  const ctaLabel = widget.text3 || "Learn more"

  const banner = (
    <div
      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-sm shadow-md"
      style={{
        backgroundColor: widget.backgroundColor,
        color: widget.textColor,
      }}
    >
      <div>
        <div className="font-semibold">{widget.name || "Website announcement"}</div>
        <div className="text-xs opacity-90">
          {widget.text1 || "Highlight your latest offer here."}
        </div>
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
      <div className="font-semibold mb-1">{widget.name || "On-page promo"}</div>
      <div className="text-xs opacity-90 mb-1">
        {widget.text1 || "Short punchy line about your promo."}
      </div>
      <div className="text-[11px] opacity-75 mb-3">
        {widget.text2 || "Use this area for a bit more detail."}
      </div>
    </div>
  )

  return (
    <div className="relative min-h-[420px] overflow-hidden rounded-lg border bg-white">
      <div className="flex items-center gap-2 border-b bg-gray-100 px-3 py-2 text-xs text-gray-600">
        <span className="inline-flex h-2 w-2 rounded-full bg-red-400" />
        <span className="inline-flex h-2 w-2 rounded-full bg-yellow-400" />
        <span className="inline-flex h-2 w-2 rounded-full bg-green-400" />
        <span className="ml-3 truncate">https://demo-site.example.com/landing</span>
      </div>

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

        {/* Banner positions */}
        {widget.position === "TOP" && (
          <div className="absolute left-0 right-0 top-0 z-20">{banner}</div>
        )}
        {widget.position === "BOTTOM" && (
          <div className="absolute bottom-0 left-0 right-0 z-20">{banner}</div>
        )}

        {/* Floating (card) positions */}
        {widget.position === "BOTTOM_RIGHT" && (
          <div className="absolute bottom-4 right-4 z-20">{floating}</div>
        )}

        {widget.position === "TOP_LEFT" && (
          <div className="absolute top-4 left-4 z-20">{floating}</div>
        )}
        {widget.position === "TOP_RIGHT" && (
          <div className="absolute top-4 right-4 z-20">{floating}</div>
        )}
        {widget.position === "BOTTOM_LEFT" && (
          <div className="absolute bottom-4 left-4 z-20">{floating}</div>
        )}

        {widget.position === "LEFT_CENTER" && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 z-20">{floating}</div>
        )}
        {widget.position === "RIGHT_CENTER" && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 z-20">{floating}</div>
        )}

        {widget.position === "CENTER" && (
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
            {floating}
          </div>
        )}

        {widget.position === "FLOATING_TOP" && (
          <div className="absolute left-1/2 top-6 -translate-x-1/2 z-20">{floating}</div>
        )}
        {widget.position === "FLOATING_BOTTOM" && (
          <div className="absolute left-1/2 bottom-6 -translate-x-1/2 z-20">{floating}</div>
        )}
        {widget.position === "FLOATING_CENTER" && (
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-20">
            {floating}
          </div>
        )}
      </div>
    </div>
  )
}

export default function WidgetDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id: widgetId } = React.use(params)
  const { isAuthenticated, isLoading } = useAuth()
  const router = useRouter()

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [draft, setDraft] = useState<WidgetDraft | null>(null)

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login")
    }
  }, [isAuthenticated, isLoading, router])

  useEffect(() => {
    let cancelled = false

    async function loadWidget() {
      try {
        const res = await fetch(`/api/widgets/${widgetId}`)
        if (!res.ok) {
          const data = await res.json().catch(() => ({}))
          throw new Error(data.error || "Failed to load widget")
        }

        const data = await res.json()
        if (!cancelled && data.widget) {
          const w = data.widget
          setDraft({
            companyId: w.companyId,
            name: w.name || "",
            text1: w.text1 || "",
            text2: w.text2 || "",
            text3: w.text3 || "",
            durationSeconds: w.durationSeconds || 0,
            position: ((w.position as PositionOption) || "TOP") as PositionOption,
            backgroundColor: w.backgroundColor || "#3B82F6",
            textColor: w.textColor || "#FFFFFF",
          })
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(err.message || "Failed to load widget")
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    loadWidget()

    return () => {
      cancelled = true
    }
  }, [widgetId])

  function handleFieldChange<K extends keyof WidgetDraft>(key: K, value: WidgetDraft[K]) {
    setDraft((prev) => (prev ? { ...prev, [key]: value } : prev))
  }

  async function handleSave() {
    if (!draft) return
    setSaving(true)
    setError("")

    try {
      const res = await fetch(`/api/widgets/${widgetId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(draft),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || "Failed to update widget")
      }

      router.push("/widgets")
      router.refresh()
    } catch (err: any) {
      setError(err.message || "Something went wrong")
    } finally {
      setSaving(false)
    }
  }

  if (isLoading || loading || !draft) {
    return <div>Loading widget...</div>
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Edit Widget</CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 rounded-md bg-red-50 p-3 text-sm text-red-600">{error}</div>
        )}

        <div className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4 text-sm">
              <div className="space-y-2">
                <Label htmlFor="name">Title</Label>
                <Input
                  id="name"
                  value={draft.name}
                  onChange={(e) => handleFieldChange("name", e.target.value)}
                  disabled={saving}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="text1">Text 1</Label>
                <Textarea
                  id="text1"
                  rows={3}
                  value={draft.text1}
                  onChange={(e) => handleFieldChange("text1", e.target.value)}
                  disabled={saving}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="text2">Text 2</Label>
                <Textarea
                  id="text2"
                  rows={3}
                  value={draft.text2}
                  onChange={(e) => handleFieldChange("text2", e.target.value)}
                  disabled={saving}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="text3">Text 3</Label>
                <Textarea
                  id="text3"
                  rows={3}
                  value={draft.text3}
                  onChange={(e) => handleFieldChange("text3", e.target.value)}
                  disabled={saving}
                />
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="durationSeconds">Duration (seconds)</Label>
                  <Input
                    id="durationSeconds"
                    type="number"
                    min={0}
                    value={draft.durationSeconds}
                    onChange={(e) =>
                      handleFieldChange("durationSeconds", Number(e.target.value) || 0)
                    }
                    disabled={saving}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="position">Position</Label>
                  <select
                    id="position"
                    className="block w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm"
                    value={draft.position}
                    onChange={(e) =>
                      handleFieldChange("position", e.target.value as PositionOption)
                    }
                    disabled={saving}
                  >
                    <option value="TOP">Top bar</option>
                    <option value="BOTTOM">Bottom bar</option>
                    <option value="BOTTOM_RIGHT">Bottom right card</option>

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

                <div className="space-y-2">
                  <Label>Colors</Label>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1 text-xs">
                      <span>BG</span>
                      <Input
                        type="color"
                        className="h-8 w-10 cursor-pointer p-0"
                        value={draft.backgroundColor}
                        onChange={(e) =>
                          handleFieldChange("backgroundColor", e.target.value)
                        }
                        disabled={saving}
                      />
                    </div>

                    <div className="flex items-center gap-1 text-xs">
                      <span>Text</span>
                      <Input
                        type="color"
                        className="h-8 w-10 cursor-pointer p-0"
                        value={draft.textColor}
                        onChange={(e) => handleFieldChange("textColor", e.target.value)}
                        disabled={saving}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="mb-2 text-base font-semibold">Website preview</h2>
              <DemoWidgetPreview widget={draft} />
            </div>
          </div>

          <div className="flex justify-between gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/widgets")}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="button" onClick={handleSave} disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
