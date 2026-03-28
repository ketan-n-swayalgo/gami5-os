import type { GameModule } from './types'

export type GameLoader = () => Promise<{ default: GameModule }>

const GAME_REGISTRY: Record<string, GameLoader> = {}

export async function loadGame(gameId: string): Promise<GameModule> {
  const loader = GAME_REGISTRY[gameId]
  if (!loader) {
    throw new Error(`Game "${gameId}" is not registered.`)
  }
  const module = await loader()
  return module.default
}

export function getRegisteredGames(): string[] {
  return Object.keys(GAME_REGISTRY)
}

export function registerGame(gameId: string, loader: GameLoader): void {
  GAME_REGISTRY[gameId] = loader
}
