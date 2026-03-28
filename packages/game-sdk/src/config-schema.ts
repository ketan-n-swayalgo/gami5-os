export type ConfigFieldType =
  | 'color'
  | 'text'
  | 'number'
  | 'select'
  | 'toggle'
  | 'asset-picker'
  | 'reward-table'
  | 'slice-editor'

export type ConfigField =
  | { type: 'color'; key: string; label: string; default: string }
  | { type: 'text'; key: string; label: string; default: string; maxLength?: number }
  | { type: 'number'; key: string; label: string; default: number; min?: number; max?: number; step?: number }
  | { type: 'select'; key: string; label: string; default: string; options: { label: string; value: string }[] }
  | { type: 'toggle'; key: string; label: string; default: boolean }
  | { type: 'asset-picker'; key: string; label: string; assets: { id: string; label: string; preview: string }[] }
  | { type: 'reward-table'; key: string; label: string }
  | { type: 'slice-editor'; key: string; label: string }

export interface ConfigSection {
  id: string
  label: string
  fields: ConfigField[]
}

export interface GameConfigSchema {
  sections: ConfigSection[]
}
