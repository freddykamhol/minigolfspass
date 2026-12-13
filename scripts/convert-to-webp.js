import sharp from 'sharp'
import fs from 'fs'
import path from 'path'

const DIRS = ['src/assets/images', 'src/assets/chilloutbay']
const QUALITY = 82
const SKIP = ['galerie'] // Galerie-Bilder werden vom Admin-Panel verwaltet

function walk(dir) {
	const results = []
	if (!fs.existsSync(dir)) return results
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name)
		if (entry.isDirectory()) {
			if (SKIP.includes(entry.name)) continue
			results.push(...walk(full))
		} else if (/\.(jpe?g|png)$/i.test(entry.name)) {
			results.push(full)
		}
	}
	return results
}

async function main() {
	const files = []
	for (const dir of DIRS) {
		files.push(...walk(dir))
	}
	console.log(`🔍 ${files.length} Bilder gefunden\n`)

	let converted = 0
	let skipped = 0
	let failed = 0

	for (const file of files) {
		const out = file.replace(/\.(jpe?g|png)$/i, '.webp')
		try {
			const before = fs.statSync(file).size
			await sharp(file)
				.webp({ quality: QUALITY, effort: 4 })
				.toFile(out)
			const after = fs.statSync(out).size
			const saved = Math.round((1 - after / before) * 100)
			console.log(`✅ ${path.relative(IMAGES_DIR, file)} → .webp (${saved}% kleiner)`)
			fs.unlinkSync(file)
			converted++
		} catch (err) {
			console.error(`❌ ${file}: ${err.message}`)
			failed++
		}
	}

	console.log(`\n🎉 Fertig: ${converted} konvertiert, ${failed} fehlgeschlagen`)
}

main()