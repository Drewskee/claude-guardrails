export interface Member {
  bioguide_id: string
  voter_id: string
  first_name: string
  last_name: string
  full_name: string
  party: 'Republican' | 'Democratic'
  abbreviated_state: string
  district: number | null
  chamber: string
  profile_image_url: string
  official_website_url: string
  leadership: string
  ideology_score: number
  ideology_percentile: number
  ideology_label: string
  total_votes: number
}

export interface MembersResponse {
  success: boolean
  data: Member[]
  meta: {
    total: number
    page: number
    pageSize: number
  }
}
