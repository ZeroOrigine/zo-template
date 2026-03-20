'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase-client'

type FeedbackType = 'bug' | 'feature' | 'question' | 'other'

export function FeedbackWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [type, setType] = useState<FeedbackType>('bug')
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const supabase = createClient()

    await supabase.from('feedback').insert({
      type,
      message,
      email: email || null,
      page_url: window.location.href,
      product_name: process.env.NEXT_PUBLIC_PRODUCT_NAME,
      project_id: process.env.NEXT_PUBLIC_PROJECT_ID,
      user_agent: navigator.userAgent,
    })

    setSubmitted(true)
    setTimeout(() => {
      setIsOpen(false)
      setSubmitted(false)
      setMessage('')
    }, 2000)
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-full shadow-lg hover:bg-blue-700 transition-colors text-sm"
      >
        Feedback
      </button>
    )
  }

  return (
    <div className="fixed bottom-4 right-4 w-80 bg-white rounded-lg shadow-xl border p-4 z-50">
      {submitted ? (
        <p className="text-green-600 text-center py-4">Thanks for your feedback!</p>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="flex justify-between items-center mb-3">
            <h3 className="font-semibold text-sm">Send Feedback</h3>
            <button type="button" onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-600">&times;</button>
          </div>
          <select value={type} onChange={(e) => setType(e.target.value as FeedbackType)} className="w-full border rounded p-2 text-sm mb-2">
            <option value="bug">Bug Report</option>
            <option value="feature">Feature Request</option>
            <option value="question">Question</option>
            <option value="other">Other</option>
          </select>
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Tell us what's on your mind..." className="w-full border rounded p-2 text-sm mb-2 h-24 resize-none" required />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email (optional)" className="w-full border rounded p-2 text-sm mb-3" />
          <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded text-sm hover:bg-blue-700 transition-colors">Send</button>
        </form>
      )}
    </div>
  )
}
