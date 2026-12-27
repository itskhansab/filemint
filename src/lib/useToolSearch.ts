import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { getCategory, tools, type Tool } from '../data/tools'

export function useToolSearch(query: string): Tool[] {
  const { t } = useTranslation()
  return useMemo(() => {
    const normalized = query.trim().toLowerCase()
    if (!normalized) return tools
    const terms = normalized.split(/\s+/)
    return tools
      .map((tool) => {
        const name = t(tool.nameKey).toLowerCase()
        const description = t(tool.descKey).toLowerCase()
        const categoryNames = tool.categories.map((id) => t(getCategory(id).nameKey).toLowerCase()).join(' ')
        const haystack = `${name} ${description} ${categoryNames} ${tool.slug} ${tool.keywords.join(' ')}`
        let score = 0
        for (const term of terms) {
          if (!haystack.includes(term)) return { tool, score: -1 }
          if (name.startsWith(term)) score += 5
          else if (name.includes(term)) score += 3
          else if (description.includes(term)) score += 1
        }
        return { tool, score }
      })
      .filter((entry) => entry.score >= 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.tool)
  }, [query, t])
}
