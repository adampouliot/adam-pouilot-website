import * as React from 'react'
import { render } from '@react-email/render'
import { TEMPLATES } from './registry'

// Server-only: reads RESEND_API_KEY. Never import from client components.
//
// Environment variables:
//   RESEND_API_KEY      (required) API key from https://resend.com/api-keys
//   CONTACT_FROM_EMAIL  (optional) From header, on a domain verified in Resend,
//                       e.g. "Adam Pouliot <contact@adampouliot.com>".
//                       Defaults to Resend's shared test sender, which can only
//                       deliver to the email address that owns the Resend account.
const DEFAULT_FROM = 'Adam Pouliot Website <onboarding@resend.dev>'

export interface SendTemplateEmailOptions {
  templateData?: Record<string, any>
  /** Dedupes retries of the same logical send. */
  idempotencyKey?: string
  replyTo?: string
}

/** Renders a registered React Email template and sends it through Resend. */
export async function sendTemplateEmail(
  templateName: string,
  to: string,
  options: SendTemplateEmailOptions = {}
): Promise<{ sent: true }> {
  const apiKey = process.env['RESEND_API_KEY']
  if (!apiKey) {
    throw new Error('RESEND_API_KEY is not configured')
  }

  const template = TEMPLATES[templateName]
  if (!template) {
    throw new Error(
      `Template '${templateName}' not found. Available: ${Object.keys(TEMPLATES).join(', ')}`
    )
  }

  // Template-level `to` takes precedence: notification templates always
  // send to their fixed address.
  const recipient = template.to || to
  if (!recipient) {
    throw new Error('Recipient is required (the template defines no fixed recipient)')
  }

  const templateData = options.templateData ?? {}
  const element = React.createElement(template.component, templateData)
  const html = await render(element)
  const text = await render(element, { plainText: true })
  const subject =
    typeof template.subject === 'function' ? template.subject(templateData) : template.subject

  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json',
  }
  if (options.idempotencyKey) headers['Idempotency-Key'] = options.idempotencyKey

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      from: process.env['CONTACT_FROM_EMAIL'] || DEFAULT_FROM,
      to: [recipient],
      subject,
      html,
      text,
      reply_to: options.replyTo,
    }),
  })

  if (!res.ok) {
    throw new Error(`Resend API error ${res.status}: ${await res.text()}`)
  }

  return { sent: true }
}
