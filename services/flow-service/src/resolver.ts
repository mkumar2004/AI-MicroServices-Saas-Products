// ─── RESOLVE TEMPLATE VARIABLES ───────────
// Replaces {{variable}} with actual values
// from the context (data passed between nodes)

export const resolveVariables = (
  template: any,
  context:  Record<string, any>
): any => {
  if (typeof template === "string") {
    return template.replace(/\{\{([^}]+)\}\}/g, (_, key) => {
      const keys  = key.trim().split(".")
      let   value = context

      for (const k of keys) {
        value = value?.[k]
      }

      return value !== undefined ? String(value) : `{{${key}}}`
    })
  }

  if (Array.isArray(template)) {
    return template.map((item) => resolveVariables(item, context))
  }

  if (typeof template === "object" && template !== null) {
    const result: Record<string, any> = {}
    for (const [key, val] of Object.entries(template)) {
      result[key] = resolveVariables(val, context)
    }
    return result
  }

  return template
}

// ─── EVALUATE CONDITION ────────────────────
export const evaluateCondition = (
  leftValue:  any,
  operator:   string,
  rightValue: any
): boolean => {
  const left  = String(leftValue  || "").toLowerCase()
  const right = String(rightValue || "").toLowerCase()

  switch (operator) {
    case "equals":       return left === right
    case "not_equals":   return left !== right
    case "contains":     return left.includes(right)
    case "not_contains": return !left.includes(right)
    case "greater_than": return Number(leftValue) > Number(rightValue)
    case "less_than":    return Number(leftValue) < Number(rightValue)
    case "exists":       return leftValue !== undefined && leftValue !== null && leftValue !== ""
    case "not_exists":   return leftValue === undefined || leftValue === null || leftValue === ""
    default:             return false
  }
}