import axios                from "axios"
import { resolveVariables } from "../resolver"

export const executeHTTPRequest = async (
  nodeData: any,
  context:  Record<string, any>
): Promise<Record<string, any>> => {

  const url     = resolveVariables(nodeData.url    || "", context)
  const method  = nodeData.method || "GET"
  const headers = resolveVariables(nodeData.headers || {}, context)

  let body: any = undefined
  if (nodeData.body) {
    try {
      const resolvedBody = resolveVariables(nodeData.body, context)
      body = typeof resolvedBody === "string"
        ? JSON.parse(resolvedBody)
        : resolvedBody
    } catch {
      body = resolveVariables(nodeData.body, context)
    }
  }

  if (!url) throw new Error("HTTP: URL is required")

  const response = await axios({
    method:  method.toLowerCase(),
    url,
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    data: body,
    timeout: 30000,
  })

  const outputVar = nodeData.outputVar || "http_result"

  return {
    [outputVar]:           response.data,
    http_status:           response.status,
    http_success:          response.status < 400,
    _lastNode:             nodeData.label,
  }
}