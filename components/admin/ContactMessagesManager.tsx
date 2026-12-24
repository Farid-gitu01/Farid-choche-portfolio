'use client'

import { useMemo, useState } from 'react'
import { db } from '@/lib/firebase-db'
import {
  ADMIN_BTN_DANGER,
  ADMIN_BTN_SECONDARY,
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
} from '@/components/admin/AdminUI'
import type { ContactMessageRecord } from '@/components/admin/AnalyticsCharts'
import { CheckCircle2, Mail, Trash2 } from 'lucide-react'

interface ContactMessagesManagerProps {
  messages: ContactMessageRecord[]
  onStatus: (type: 'success' | 'error', text: string) => void
}

export default function ContactMessagesManager({
  messages,
  onStatus,
}: ContactMessagesManagerProps) {
  const [filter, setFilter] = useState<'all' | 'unread' | 'read'>('all')
  const [search, setSearch] = useState('')

  const filteredMessages = useMemo(() => {
    const q = search.trim().toLowerCase()
    return messages.filter((m) => {
      if (filter !== 'all' && m.status !== filter) return false
      if (q) {
        const hit =
          m.name.toLowerCase().includes(q) ||
          m.email.toLowerCase().includes(q) ||
          m.subject.toLowerCase().includes(q) ||
          m.message.toLowerCase().includes(q)
        if (!hit) return false
      }
      return true
    })
  }, [messages, filter, search])

  const handleToggleRead = async (msg: ContactMessageRecord) => {
    try {
      const nextStatus: ContactMessageRecord['status'] =
        msg.status === 'unread' ? 'read' : 'unread'
      await db.set(`messages/${msg.id}`, {
        name: msg.name,
        email: msg.email,
        subject: msg.subject,
        message: msg.message,
        createdAt: msg.createdAt,
        status: nextStatus,
      })
      onStatus('success', `Message marked as ${nextStatus}.`)
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to update message.')
    }
  }

  const handleDelete = async (msg: ContactMessageRecord) => {
    if (!window.confirm(`Delete message from ${msg.name}?`)) return
    try {
      await db.set(`messages/${msg.id}`, null)
      onStatus('success', 'Message deleted.')
    } catch (error) {
      onStatus('error', error instanceof Error ? error.message : 'Failed to delete message.')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Contact Messages</h2>
          <p className="text-sm text-[#9CA3AF]">
            Private visitor inquiries persisted under Firebase `/messages`.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full border border-[#FFD600]/35 bg-[#FFD600]/15 text-[#FFD600] text-xs font-mono font-semibold">
          {messages.filter((m) => m.status === 'unread').length} Unread
        </span>
      </div>

      <div className={`${ADMIN_CARD_CLASS} space-y-4`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex gap-2">
            {(['all', 'unread', 'read'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilter(st)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize cursor-pointer ${
                  filter === st
                    ? 'bg-[#FFD600] text-[#090909]'
                    : 'bg-[#090909] border border-[#303030] text-[#A3A3A3]'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search messages..."
            className={`${ADMIN_INPUT_CLASS} sm:max-w-xs`}
          />
        </div>

        {filteredMessages.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#303030] bg-[#090909] p-8 text-center">
            <Mail className="w-6 h-6 text-[#A3A3A3] mx-auto mb-2" aria-hidden="true" />
            <p className="text-sm text-[#A3A3A3]">
              {messages.length === 0
                ? 'No contact messages received yet.'
                : 'No messages match the current filters.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredMessages.map((msg) => (
              <div
                key={msg.id}
                className={`rounded-xl border p-4 space-y-2 ${
                  msg.status === 'unread'
                    ? 'border-[#FF3333]/50 bg-[#FF3333]/5'
                    : 'border-[#303030] bg-[#090909]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-sm text-white">{msg.subject}</h3>
                      <span
                        className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded ${
                          msg.status === 'unread'
                            ? 'bg-[#FF3333] text-[#FFFFFF] font-bold'
                            : 'bg-[#242424] text-[#A3A3A3]'
                        }`}
                      >
                        {msg.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#9CA3AF] mt-0.5">
                      From {msg.name} ({msg.email}) · {msg.createdAt.slice(0, 16).replace('T', ' ')}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleToggleRead(msg)}
                      className={ADMIN_BTN_SECONDARY}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {msg.status === 'unread' ? 'Mark Read' : 'Mark Unread'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(msg)}
                      className={ADMIN_BTN_DANGER}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Delete
                    </button>
                  </div>
                </div>

                <p className="text-sm text-[#D1D5DB] whitespace-pre-wrap leading-relaxed">
                  {msg.message}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
