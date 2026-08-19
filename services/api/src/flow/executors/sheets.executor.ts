// import axios                from "axios"
// import { resolveVariables } from "../resolver"

// export const executeGoogleSheets = async (
//   nodeData: any,
//   context:  Record<string, any>
// ): Promise<Record<string, any>> => {

//   const operation     = nodeData.operation     || "append"
//   const spreadsheetId = resolveVariables(nodeData.spreadsheetId || "", context)
//   const range         = resolveVariables(nodeData.range || "Sheet1!A:Z", context)
//   const apiKey        = process.env.GOOGLE_API_KEY

//   if (!spreadsheetId) {
//     throw new Error("Google Sheets: spreadsheetId is required")
//   }

//   if (operation === "append") {
//     // Build row values from nodeData.columns or context
//     const columns = nodeData.columns || []
//     const values  = columns.length > 0
//       ? [columns.map((col: string) => resolveVariables(col, context))]
//       : [[
//           new Date().toISOString(),
//           JSON.stringify(context).slice(0, 100),
//         ]]

//     const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}:append?valueInputOption=USER_ENTERED&key=${apiKey}`

//     await axios.post(url, {
//       values,
//     })

//     return {
//       sheets_appended: true,
//       sheets_range:    range,
//       sheets_rows:     values.length,
//       _lastNode:       nodeData.label,
//     }
//   }

//   if (operation === "read") {
//     const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}?key=${apiKey}`
//     const res = await axios.get(url)

//     const outputVar = nodeData.outputVar || "sheets_data"
//     return {
//       [outputVar]:  res.data.values || [],
//       sheets_count: res.data.values?.length || 0,
//       _lastNode:    nodeData.label,
//     }
//   }

//   throw new Error(`Google Sheets: Unknown operation: ${operation}`)
// }
import { google }                 from "googleapis"
import { getAuthenticatedClient } from "../google/oauth"
import { resolveVariables }       from "../resolver"

export const executeGoogleSheets = async (
  nodeData: any,
  context:  Record<string, any>
): Promise<Record<string, any>> => {

  const spreadsheetId = resolveVariables(nodeData.spreadsheetId || "", context)
  const range         = resolveVariables(nodeData.range || "Sheet1!A:Z", context)
  const operation     = nodeData.operation || "append"
  const orgId         = context.orgId || "default"

  console.log("📊 Google Sheets →", operation, spreadsheetId)

  if (!spreadsheetId) {
    throw new Error("Google Sheets: Spreadsheet ID is required")
  }

  const auth   = await getAuthenticatedClient(orgId)
  const sheets = google.sheets({ version: "v4", auth })

  if (operation === "append") {
    const columns = nodeData.columns || []
    const values  = columns.length > 0
      ? [columns.map((col: string) => resolveVariables(col, context))]
      : [[
          new Date().toISOString(),
          context.name    || "",
          context.email   || "",
          context.message || "",
          JSON.stringify(context).slice(0, 200),
        ]]

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range,
      valueInputOption: "USER_ENTERED",
      requestBody:      { values },
    })

    console.log("✅ Sheets row appended")
    return {
      sheets_appended: true,
      sheets_range:    range,
      _lastNode:       nodeData.label,
    }
  }

  if (operation === "read") {
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    })

    const outputVar = nodeData.outputVar || "sheets_data"
    console.log("✅ Sheets rows read:", res.data.values?.length || 0)
    return {
      [outputVar]:  res.data.values || [],
      sheets_count: res.data.values?.length || 0,
      _lastNode:    nodeData.label,
    }
  }

  throw new Error(`Google Sheets: Unknown operation: ${operation}`)
}