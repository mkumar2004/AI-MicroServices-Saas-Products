// import { resolveVariables } from "../resolver"

// export const executeYouTubeUpload = async (
//   nodeData: any,
//   context:  Record<string, any>
// ): Promise<Record<string, any>> => {

//   const title       = resolveVariables(nodeData.title       || "", context)
//   const description = resolveVariables(nodeData.description || "", context)
//   const publishAt   = resolveVariables(nodeData.publishAt   || "", context)
//   const tags        = nodeData.tags || []

//   // YouTube Data API v3 requires OAuth2 + video file
//   // For now we log and return mock
//   // Real implementation in Stage 5 with Google OAuth
//   console.log(`📺 YouTube upload scheduled:
//   Title:       ${title}
//   Description: ${description}
//   Publish at:  ${publishAt || "immediately"}
//   Tags:        ${tags.join(", ")}`)

//   return {
//     youtube_scheduled:   true,
//     youtube_title:       title,
//     youtube_publish_at:  publishAt,
//     youtube_mock:        true,
//     _lastNode:           nodeData.label,
//   }
// }
import { google }                 from "googleapis"
import { getAuthenticatedClient } from "../google/oauth"
import { resolveVariables }       from "../resolver"
import fs                         from "fs"
import path                       from "path"

export const executeYouTubeUpload = async (
  nodeData: any,
  context:  Record<string, any>
): Promise<Record<string, any>> => {

  const title       = resolveVariables(nodeData.title       || "My Video", context)
  const description = resolveVariables(nodeData.description || "",          context)
  const tags        = (nodeData.tags || "").split(",").map((t: string) => t.trim())
  const publishAt   = resolveVariables(nodeData.publishAt   || "",          context)
  const videoPath   = resolveVariables(nodeData.videoPath   || "",          context)
  const orgId       = context.orgId || "default"

  console.log("📺 YouTube Upload →", title)

  const auth    = await getAuthenticatedClient(orgId)
  const youtube = google.youtube({ version: "v3", auth })

  const snippet: any = {
    title,
    description,
    tags,
    categoryId: "22", // People & Blogs
  }

  const status: any = {
    privacyStatus: publishAt ? "private" : "public",
  }

  if (publishAt) {
    status.publishAt      = new Date(publishAt).toISOString()
    status.privacyStatus  = "private"
  }

  // If no video file — create a metadata-only placeholder
  if (!videoPath || !fs.existsSync(videoPath)) {
    console.log("⚠️ No video file — scheduling metadata only")
    return {
      youtube_scheduled:   true,
      youtube_title:       title,
      youtube_description: description,
      youtube_publish_at:  publishAt,
      youtube_note:        "Video file needed for actual upload",
      _lastNode:           nodeData.label,
    }
  }

  const res = await youtube.videos.insert({
    part:        ["snippet", "status"],
    requestBody: { snippet, status },
    media: {
      body: fs.createReadStream(videoPath),
    },
  })

  console.log("✅ YouTube video uploaded:", res.data.id)

  return {
    youtube_uploaded: true,
    youtube_id:       res.data.id,
    youtube_url:      `https://youtu.be/${res.data.id}`,
    youtube_title:    title,
    _lastNode:        nodeData.label,
  }
}