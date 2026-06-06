'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { X, Plus, Loader2 } from 'lucide-react'
import { createNote } from '@/app/actions'

type NoteType = 'NOTE' | 'LINK' | 'JOURNAL' | 'TOPIC'
type Category = 'CS_FUNDAMENTALS' | 'TECHNOLOGY' | 'DAILY_JOURNAL' | 'GENERAL'

const DEFAULT_FORM = {
  title: '',
  content: '',
  type: 'NOTE' as NoteType,
  category: 'GENERAL' as Category,
  url: '',
  tags: '',
  pinned: false,
}

const inputStyle = {
  background: 'var(--bg)',
  border: '1px solid var(--border)',
  color: 'var(--text)',
  borderRadius: '8px',
  padding: '10px 12px',
  width: '100%',
  fontSize: '14px',
  outline: 'none',
}

export default function CreateModal({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const [form, setForm] = useState(DEFAULT_FORM)
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  function set<K extends keyof typeof DEFAULT_FORM>(k: K, v: (typeof DEFAULT_FORM)[K]) {
    setForm((f) => ({ ...f, [k]: v }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.title.trim()) {
      setError('Title is required.')
      return
    }
    setError('')

    startTransition(async () => {
      await createNote({
        title: form.title.trim(),
        content: form.content.trim() || undefined,
        type: form.type,
        category: form.category,
        url: form.url.trim() || undefined,
        pinned: form.pinned,
        tags: form.tags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      })
      router.refresh()
      onClose()
    })
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl p-6 flex flex-col gap-5"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold" style={{ color: 'var(--text)' }}>
            New Entry
          </h2>
          <button
            onClick={onClose}
            className="transition-opacity hover:opacity-70"
            style={{ color: 'var(--muted)' }}
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-xs mb-1.5" style={{ color: 'var(--muted)' }}>Type</label>
              <select
                value={form.type}
                onChange={(e) => set('type', e.target.value as NoteType)}
                style={{ ...inputStyle, cursor: 'pointer' }}
              >
                <option value="NOTE">Note</option>
                <option value="LINK">Link</option>
                <option value="JOURNAL">Journal</option>
                <option value="TOPIC">Topic</option>
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-xs mb-1.5" style={{ color: 'var(--muted)' }}>Category</label>
              <select
                value={form.category}
                onChange={(e) => set('category', e.target.value as Category)}
                style={{ ...inputStyle, cursor: 'pointer' }}
              >
                <option value="GENERAL">General</option>
                <option value="CS_FUNDAMENTALS">CS Fundamentals</option>
                <option value="TECHNOLOGY">Technology</option>
                <option value="DAILY_JOURNAL">Daily Journal</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs mb-1.5" style={{ color: 'var(--muted)' }}>
              Title <span style={{ color: 'var(--accent)' }}>*</span>
            </label>
            <input
              type="text"
              placeholder="e.g. DBMS — ACID Properties"
              value={form.title}
              onChange={(e) => set('title', e.target.value)}
              style={inputStyle}
              onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--accent)')}
              onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
            />
          </div>

          {form.type === 'LINK' && (
            <div>
              <label className="block text-xs mb-1.5" style={{ color: 'var(--muted)' }}>URL</label>
              <input
                type="url"
                placeholder="https://..."
                value={form.url}
                onChange={(e) => set('url', e.target.value)}
                style={inputStyle}
                onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--accent)')}
                onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
              />
            </div>
          )}

          <div>
            <label className="block text-xs mb-1.5" style={{ color: 'var(--muted)' }}>
              Content <span style={{ opacity: 0.5 }}>(Markdown supported)</span>
            </label>
            <textarea
              placeholder="Write your notes here…"
              value={form.content}
              onChange={(e) => set('content', e.target.value)}
              rows={6}
              style={{ ...inputStyle, resize: 'vertical', fontFamily: 'var(--font-mono)' }}
              onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--accent)')}
              onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
            />
          </div>

          <div>
            <label className="block text-xs mb-1.5" style={{ color: 'var(--muted)' }}>
              Tags <span style={{ opacity: 0.5 }}>(comma-separated)</span>
            </label>
            <input
              type="text"
              placeholder="dbms, transactions, acid"
              value={form.tags}
              onChange={(e) => set('tags', e.target.value)}
              style={inputStyle}
              onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--accent)')}
              onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
            />
          </div>

          <label
            className="flex items-center gap-2 text-sm cursor-pointer select-none"
            style={{ color: 'var(--muted)' }}
          >
            <input
              type="checkbox"
              checked={form.pinned}
              onChange={(e) => set('pinned', e.target.checked)}
              className="accent-emerald-500"
            />
            Pin to top
          </label>

          {error && (
            <p className="text-xs" style={{ color: '#ef4444' }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-opacity disabled:opacity-50"
            style={{ background: 'var(--accent)', color: '#000' }}
          >
            {isPending ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <Plus size={14} />
            )}
            {isPending ? 'Saving…' : 'Save Entry'}
          </button>
        </form>
      </div>
    </div>
  )
}
