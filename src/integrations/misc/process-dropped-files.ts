import fs from "fs/promises"
import * as path from "path"

const IMAGE_EXTENSIONS = new Set([".png", ".jpg", ".jpeg", ".webp"])

export function parseDroppedUriLines(raw: string): string[] {
	return raw
		.split(/\r?\n/)
		.map((line) => line.trim())
		.filter((line) => line.length > 0 && !line.startsWith("#"))
}

export function normalizeDroppedPath(raw: string): string {
	let p = raw.trim()

	if (p.startsWith("file://")) {
		p = decodeURIComponent(p.slice(7))
		if (p.startsWith("/") && p[2] === ":") {
			p = p.slice(1)
		}
	}

	return p
}

function getImageMimeType(filePath: string): string {
	const ext = path.extname(filePath).toLowerCase()
	switch (ext) {
		case ".png":
			return "image/png"
		case ".webp":
			return "image/webp"
		default:
			return "image/jpeg"
	}
}

export function pathToMentionPath(filePath: string, cwd?: string): string {
	const normalizedPath = normalizeDroppedPath(filePath).replace(/\\/g, "/")
	let normalizedCwd = cwd ? cwd.replace(/\\/g, "/") : ""

	if (!normalizedCwd) {
		return normalizedPath
	}

	if (normalizedCwd.endsWith("/")) {
		normalizedCwd = normalizedCwd.slice(0, -1)
	}

	const lowerPath = normalizedPath.toLowerCase()
	const lowerCwd = normalizedCwd.toLowerCase()

	if (lowerPath.startsWith(lowerCwd)) {
		let relativePath = normalizedPath.substring(normalizedCwd.length)
		relativePath = relativePath.startsWith("/") ? relativePath : "/" + relativePath
		return "@" + relativePath.replace(/ /g, "\\ ")
	}

	return normalizedPath
}

export function isImagePath(filePath: string): boolean {
	return IMAGE_EXTENSIONS.has(path.extname(normalizeDroppedPath(filePath)).toLowerCase())
}

/** OS/탐색기에서 드롭된 절대 경로 목록 → data URL (이미지 전용) */
export async function readImageDataUrlsFromPaths(paths: string[]): Promise<string[]> {
	const results: string[] = []

	for (const raw of paths) {
		if (!raw || raw.startsWith("#")) {
			continue
		}

		const filePath = normalizeDroppedPath(raw)
		const ext = path.extname(filePath).toLowerCase()

		if (!IMAGE_EXTENSIONS.has(ext)) {
			continue
		}

		try {
			const buffer = await fs.readFile(filePath)
			const mimeType = getImageMimeType(filePath)
			results.push(`data:${mimeType};base64,${buffer.toString("base64")}`)
		} catch {
			// skip unreadable paths
		}
	}

	return results
}

export async function processDroppedUriText(
	raw: string,
	cwd?: string,
): Promise<{ images: string[]; mentionText: string }> {
	const lines = parseDroppedUriLines(raw)
	const imagePaths: string[] = []
	const contextPaths: string[] = []

	for (const line of lines) {
		const normalized = normalizeDroppedPath(line)
		if (isImagePath(normalized)) {
			imagePaths.push(normalized)
		} else {
			contextPaths.push(line)
		}
	}

	const images = await readImageDataUrlsFromPaths(imagePaths)
	const mentionText = contextPaths
		.map((line) => pathToMentionPath(line, cwd))
		.join(" ")
		.trim()

	return { images, mentionText }
}
