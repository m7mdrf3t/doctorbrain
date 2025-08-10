// Common types used throughout the application

export type ApiError = {
  message: string
  code?: string
  details?: string
}

export type ApiResponse<T = unknown> = {
  data?: T
  error?: ApiError
}

export type JsonValue = 
  | string
  | number
  | boolean
  | null
  | JsonValue[]
  | { [key: string]: JsonValue }

export type JsonObject = { [key: string]: JsonValue }

export type DatabaseRecord = {
  id: string
  created_at: string
  updated_at?: string
}

export type AuditLogEntry = {
  user_id?: string
  action: string
  table_name?: string
  record_id?: string
  old_values?: JsonObject
  new_values?: JsonObject
  ip_address?: string
  user_agent?: string
}

export type NotificationData = {
  user_id: string
  encounter_id?: string
  title: string
  message: string
  type: 'info' | 'success' | 'warning' | 'error'
  read_at?: string
}

