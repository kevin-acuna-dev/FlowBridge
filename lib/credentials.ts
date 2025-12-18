export interface Credential {
  id: string
  name: string
  type: string
  config: Record<string, any>
  createdAt: string
  updatedAt: string
}

export const credentialTypes = {
  "API REST": {
    fields: [
      { key: "baseUrl", label: "URL Base", type: "url", required: true },
      { key: "apiKey", label: "API Key", type: "password", required: false },
      { key: "authType", label: "Tipo de Autenticación", type: "select", options: ["none", "bearer", "basic", "apikey"], required: false },
      { key: "username", label: "Usuario", type: "text", required: false },
      { key: "password", label: "Contraseña", type: "password", required: false },
    ]
  },
  "Base de Datos": {
    fields: [
      { key: "type", label: "Tipo de BD", type: "select", options: ["mysql", "postgresql", "mongodb", "sqlite"], required: true },
      { key: "host", label: "Host", type: "text", required: true },
      { key: "port", label: "Puerto", type: "number", required: true },
      { key: "database", label: "Base de Datos", type: "text", required: true },
      { key: "username", label: "Usuario", type: "text", required: true },
      { key: "password", label: "Contraseña", type: "password", required: true },
    ]
  },
  "Email": {
    fields: [
      { key: "smtpHost", label: "SMTP Host", type: "text", required: true },
      { key: "smtpPort", label: "SMTP Puerto", type: "number", required: true },
      { key: "username", label: "Usuario", type: "text", required: true },
      { key: "password", label: "Contraseña", type: "password", required: true },
      { key: "fromEmail", label: "Email Remitente", type: "email", required: true },
    ]
  },
  "Cloud Storage": {
    fields: [
      { key: "provider", label: "Proveedor", type: "select", options: ["aws", "gcp", "azure", "custom"], required: true },
      { key: "accessKey", label: "Access Key", type: "text", required: true },
      { key: "secretKey", label: "Secret Key", type: "password", required: true },
      { key: "bucket", label: "Bucket", type: "text", required: true },
      { key: "region", label: "Región", type: "text", required: false },
    ]
  },
  "Webhook": {
    fields: [
      { key: "webhookUrl", label: "URL del Webhook", type: "url", required: true },
      { key: "secret", label: "Secret (opcional)", type: "password", required: false },
      { key: "method", label: "Método HTTP", type: "select", options: ["GET", "POST", "PUT"], required: false },
    ]
  },
  "Chat": {
    fields: [
      { key: "provider", label: "Proveedor", type: "select", options: ["slack", "discord", "teams", "custom"], required: true },
      { key: "webhookUrl", label: "Webhook URL", type: "url", required: true },
      { key: "botToken", label: "Bot Token", type: "password", required: false },
    ]
  },
  "E-commerce": {
    fields: [
      { key: "platform", label: "Plataforma", type: "select", options: ["shopify", "woocommerce", "magento", "custom"], required: true },
      { key: "apiUrl", label: "API URL", type: "url", required: true },
      { key: "apiKey", label: "API Key", type: "password", required: true },
      { key: "apiSecret", label: "API Secret", type: "password", required: false },
    ]
  },
  "Pagos": {
    fields: [
      { key: "provider", label: "Proveedor", type: "select", options: ["stripe", "paypal", "mercadopago", "custom"], required: true },
      { key: "apiKey", label: "API Key", type: "password", required: true },
      { key: "secretKey", label: "Secret Key", type: "password", required: true },
      { key: "environment", label: "Ambiente", type: "select", options: ["sandbox", "production"], required: true },
    ]
  }
}

