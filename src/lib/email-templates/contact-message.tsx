import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components'
import type { TemplateEntry } from './registry'

interface ContactMessageProps {
  senderEmail?: string
  message?: string
}

function ContactMessageEmail({
  senderEmail = 'someone',
  message = '',
}: ContactMessageProps) {
  return (
    <Html>
      <Head />
      <Preview>New message from {senderEmail} via adampouliot.com</Preview>
      <Body style={{ backgroundColor: '#f6f4ef', fontFamily: 'Georgia, serif', margin: 0, padding: '24px 0' }}>
        <Container style={{ backgroundColor: '#ffffff', border: '1px solid #e2ddd2', borderRadius: '4px', margin: '0 auto', maxWidth: '560px', padding: '32px' }}>
          <Heading style={{ color: '#1f2a24', fontSize: '20px', fontWeight: 600, margin: '0 0 8px' }}>
            New message from your website
          </Heading>
          <Text style={{ color: '#5c665f', fontSize: '14px', margin: '0 0 24px' }}>
            Sent through the form on adampouliot.com.
          </Text>
          <Hr style={{ borderColor: '#e2ddd2', margin: '0 0 24px' }} />
          <Section>
            <Text style={{ color: '#5c665f', fontSize: '12px', letterSpacing: '0.08em', margin: '0 0 4px', textTransform: 'uppercase' }}>From</Text>
            <Text style={{ color: '#1f2a24', fontSize: '15px', margin: '0 0 16px' }}>
              {senderEmail}
            </Text>
            <Text style={{ color: '#5c665f', fontSize: '12px', letterSpacing: '0.08em', margin: '0 0 4px', textTransform: 'uppercase' }}>Message</Text>
            <Text style={{ color: '#1f2a24', fontSize: '15px', lineHeight: '1.6', margin: 0, whiteSpace: 'pre-wrap' }}>{message}</Text>
          </Section>
          <Hr style={{ borderColor: '#e2ddd2', margin: '24px 0' }} />
          <Text style={{ color: '#9aa39c', fontSize: '12px', margin: 0 }}>
            Reply directly to this email to respond to {senderEmail}.
          </Text>
        </Container>
      </Body>
    </Html>
  )
}

export const template = {
  component: ContactMessageEmail,
  subject: (data: Record<string, any>) =>
    `Website message from ${data.senderEmail || 'someone'}`,
  displayName: 'Contact form message',
  to: 'adampouliot54@gmail.com',
  previewData: {
    senderEmail: 'jane@example.com',
    message: 'Hi Adam, loved what you are building with Kato. Would you be open to chatting?',
  },
} satisfies TemplateEntry
