import { resolveVariables, evaluateCondition } from "../resolver"

export const executeLogicNode = async (
  nodeData: any,
  context:  Record<string, any>
): Promise<{ result: Record<string, any>; branch?: string }> => {

  const nodeType = nodeData.nodeType as string

  switch (nodeType) {

    case "if_condition": {
      const leftValue  = resolveVariables(nodeData.leftValue  || "", context)
      const rightValue = resolveVariables(nodeData.rightValue || "", context)
      const operator   = nodeData.operator || "equals"

      const result = evaluateCondition(leftValue, operator, rightValue)

      return {
        result: {
          condition_result: result,
          condition_left:   leftValue,
          condition_right:  rightValue,
          _lastNode:        nodeData.label,
        },
        branch: result ? "true" : "false",
      }
    }

    case "wait": {
      const duration = Number(nodeData.duration || 1)
      const unit     = nodeData.unit || "seconds"

      const ms =
        unit === "hours"   ? duration * 3600000
        : unit === "minutes" ? duration * 60000
        : duration * 1000

      // Cap at 30 seconds for safety in free tier
      const actualMs = Math.min(ms, 30000)

      await new Promise((resolve) => setTimeout(resolve, actualMs))

      return {
        result: {
          waited:    duration,
          unit,
          _lastNode: nodeData.label,
        },
      }
    }

    case "loop": {
      const items     = resolveVariables(nodeData.items || "{{data}}", context)
      const itemArray = Array.isArray(items) ? items : [items]

      return {
        result: {
          loop_items:  itemArray,
          loop_count:  itemArray.length,
          loop_current: itemArray[0],
          _lastNode:   nodeData.label,
        },
      }
    }

    default:
      return { result: { _lastNode: nodeData.label } }
  }
}