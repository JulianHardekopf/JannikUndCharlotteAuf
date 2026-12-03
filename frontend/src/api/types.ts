export type SectionKey = 'cookbook' | 'exhibition'
export type Mood = 'LIGHT' | 'WARM' | 'EARTHY' | 'COOL' | 'DARK'
export type BackgroundType = 'COLOR' | 'GRADIENT' | 'IMAGE'

export interface Background {
  type: BackgroundType
  color1?: string | null
  color2?: string | null
  angle?: number | null
  imageId?: string | null
}

export interface Me {
  authenticated: boolean
  username: string | null
  displayName: string | null
  sections: SectionKey[]
  admin: boolean
}

export interface SiteSection {
  key: SectionKey
  title: string
  intro: string | null
  mood: Mood
  background: Background
}

export interface SectionInput {
  title: string
  intro: string | null
  mood: Mood
  background: Background
}

export interface Ingredient {
  amount: string | null
  name: string
}

export interface RecipeSummary {
  id: number
  title: string
  description: string | null
  servings: number | null
  durationMinutes: number | null
  coverImageId: string | null
  tags: string[]
  updatedAt: string
}

export interface RecipeDetail extends RecipeSummary {
  ingredients: Ingredient[]
  steps: string[]
  createdAt: string
}

export interface RecipeInput {
  title: string
  description: string | null
  servings: number | null
  durationMinutes: number | null
  coverImageId: string | null
  ingredients: Ingredient[]
  steps: string[]
  tags: string[]
}

export interface TagCount {
  tag: string
  count: number
}

export interface RoomSummary {
  id: number
  title: string
  description: string | null
  position: number
  mood: Mood
  background: Background
  workCount: number
  previewImageId: string | null
}

export interface Artwork {
  id: number
  roomId: number
  title: string
  description: string | null
  material: string | null
  technique: string | null
  dimensions: string | null
  year: string | null
  position: number
  imageIds: string[]
}

export interface RoomDetail {
  id: number
  title: string
  description: string | null
  position: number
  mood: Mood
  background: Background
  works: Artwork[]
}

export interface RoomInput {
  title: string
  description: string | null
  position?: number | null
  mood: Mood
  background: Background
}

export interface ArtworkInput {
  title: string
  description: string | null
  material: string | null
  technique: string | null
  dimensions: string | null
  year: string | null
  position?: number | null
  roomId?: number | null
  imageIds: string[]
}

export interface UploadedImage {
  id: string
  url: string
  thumbUrl: string
  width: number
  height: number
}
