import { NextRequest, NextResponse } from "next/server"
import { spawn } from "child_process"
import { writeFile, mkdir, readFile, unlink } from "fs/promises"
import { join } from "path"
import { randomUUID } from "crypto"
import { existsSync } from "fs"

const TMP_DIR = join(process.cwd(), "tmp")
const SCRIPT_PATH = join(process.cwd(), "scripts", "process_reel.py")

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()

    const url = formData.get("url") as string
    const topText = (formData.get("top_text") as string) || ""
    const bottomText = (formData.get("bottom_text") as string) || ""
    const bgColor = (formData.get("bg_color") as string) || "#E8F4F8"
    const textColor = (formData.get("text_color") as string) || "#1a1a1a"
    const topFontSize = parseInt((formData.get("top_font_size") as string) || "42")
    const bottomFontSize = parseInt((formData.get("bottom_font_size") as string) || "32")
    const logoFile = formData.get("logo") as File | null

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 })
    }

    // Ensure tmp directory exists
    await mkdir(TMP_DIR, { recursive: true })

    // Save logo if provided
    let logoPath: string | null = null
    if (logoFile && logoFile.size > 0) {
      const logoId = randomUUID().slice(0, 8)
      const ext = logoFile.name.split(".").pop() || "png"
      logoPath = join(TMP_DIR, `logo_${logoId}.${ext}`)
      const buffer = Buffer.from(await logoFile.arrayBuffer())
      await writeFile(logoPath, buffer)
    }

    // Build params for Python script
    const params = {
      url,
      logo_path: logoPath,
      top_text: topText,
      bottom_text: bottomText,
      bg_color: bgColor,
      text_color: textColor,
      top_font_size: topFontSize,
      bottom_font_size: bottomFontSize,
    }

    // Run Python script
    const result = await runPythonScript(params)

    // Clean up logo temp file
    if (logoPath && existsSync(logoPath)) {
      await unlink(logoPath).catch(() => {})
    }

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 500 })
    }

    // Read the output video and return it
    const videoPath = result.output_path
    if (!videoPath || !existsSync(videoPath)) {
      return NextResponse.json({ error: "Output video not found" }, { status: 500 })
    }

    const videoBuffer = await readFile(videoPath)

    return new NextResponse(videoBuffer, {
      headers: {
        "Content-Type": "video/mp4",
        "Content-Disposition": `attachment; filename="reel_editado_${result.job_id}.mp4"`,
        "Content-Length": videoBuffer.length.toString(),
      },
    })
  } catch (error) {
    console.error("Reels processing error:", error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    )
  }
}

interface ScriptResult {
  success: boolean
  output_path?: string
  job_id?: string
  crop_box?: number[]
  error?: string
}

function runPythonScript(params: Record<string, unknown>): Promise<ScriptResult> {
  return new Promise((resolve) => {
    const paramsJson = JSON.stringify(params)
    const proc = spawn("python3", [SCRIPT_PATH, paramsJson], {
      cwd: process.cwd(),
      env: { ...process.env },
    })

    let stdout = ""
    let stderr = ""

    proc.stdout.on("data", (data: Buffer) => {
      stdout += data.toString()
    })

    proc.stderr.on("data", (data: Buffer) => {
      stderr += data.toString()
    })

    proc.on("close", (code: number | null) => {
      // Find the RESULT line in stdout
      const lines = stdout.trim().split("\n")
      const resultLine = lines.find((l) => l.startsWith("RESULT:"))

      if (resultLine) {
        try {
          const result = JSON.parse(resultLine.replace("RESULT:", ""))
          resolve(result)
          return
        } catch {
          // JSON parse failed
        }
      }

      if (code !== 0) {
        resolve({
          success: false,
          error: `Script failed (code ${code}): ${stderr || stdout}`,
        })
      } else {
        resolve({
          success: false,
          error: "No result from processing script",
        })
      }
    })

    proc.on("error", (err: Error) => {
      resolve({
        success: false,
        error: `Failed to start script: ${err.message}`,
      })
    })

    // Timeout after 5 minutes
    setTimeout(() => {
      proc.kill()
      resolve({
        success: false,
        error: "Processing timed out after 5 minutes",
      })
    }, 300000)
  })
}

// Next.js 16 App Router handles body parsing automatically for formData
