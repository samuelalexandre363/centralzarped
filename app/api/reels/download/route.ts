import { NextRequest, NextResponse } from "next/server"
import { existsSync } from "fs"
import { readFile, unlink } from "fs/promises"
import { join } from "path"

const TMP_DIR = join(process.cwd(), "tmp")

export async function GET(request: NextRequest) {
  const jobId = request.nextUrl.searchParams.get("id")

  if (!jobId) {
    return NextResponse.json({ error: "Job ID required" }, { status: 400 })
  }

  // Sanitize job ID to prevent path traversal
  const safeJobId = jobId.replace(/[^a-zA-Z0-9-]/g, "")
  const videoPath = join(TMP_DIR, safeJobId, "final.mp4")

  if (!existsSync(videoPath)) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 })
  }

  const videoBuffer = await readFile(videoPath)

  return new NextResponse(videoBuffer, {
    headers: {
      "Content-Type": "video/mp4",
      "Content-Disposition": `attachment; filename="reel_editado_${safeJobId}.mp4"`,
      "Content-Length": videoBuffer.length.toString(),
    },
  })
}
