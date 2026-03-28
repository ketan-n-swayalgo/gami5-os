export interface Merchant {
  id: string
  email: string
  name: string
  passwordHash: string
  webhookUrl?: string | null
  webhookSecret?: string | null
  createdAt: string
  updatedAt: string
}

export type MerchantPublic = Omit<Merchant, 'passwordHash' | 'webhookSecret'>

export interface BrandKit {
  id: string
  merchantId: string
  name: string
  colors: {
    primary: string
    secondary: string
    accent: string
    background: string
    text: string
  }
  fonts: {
    heading: string | null
    body: string | null
  }
  tone: 'playful' | 'premium' | 'minimal' | 'bold' | 'friendly'
  sampleCopy: {
    headline: string
    subheadline: string
    cta: string
  }
  assets: {
    logo: string | null
  }
  createdAt: string
  updatedAt: string
}
