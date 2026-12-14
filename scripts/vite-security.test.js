import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'vite'

const root = fileURLToPath(new URL('../', import.meta.url))

test('Vite remains local and blocks secret/backend files, including import and worker queries', async t => {
	const fixture = await mkdtemp(path.join(root, '.vite-security-fixture-'))
	const external = await mkdtemp(path.join(tmpdir(), 'vite-security-external-'))
	const marker = 'VITE_SECURITY_TEST_ONLY_NOT_A_REAL_SECRET'
	let server
	t.after(async () => {
		await server?.close()
		await Promise.all([rm(fixture, { recursive: true, force: true }), rm(external, { recursive: true, force: true })])
	})
	const files = ['.env', '.env.local', '.npmrc', '.yarnrc.yml', 'secret.pem', '.git/config', 'server/data.db', 'server/index.js']
	for (const file of files) {
		await mkdir(path.dirname(path.join(fixture, file)), { recursive: true })
		await writeFile(path.join(fixture, file), marker)
	}
	await writeFile(path.join(external, 'canary.txt'), marker)
	server = await createServer({ root, envFile: false, logLevel: 'silent', server: { port: 0, watch: null } })
	await server.listen()
	assert.equal(server.httpServer.address().address, '127.0.0.1')
	assert.equal(server.config.preview.host, '127.0.0.1')
	const base = `http://127.0.0.1:${server.httpServer.address().port}`
	for (const url of ['/', '/src/main.jsx', '/shared/eventCancellation.js']) {
		const response = await fetch(base + url)
		assert.equal(response.status, 200, `Frontend still loads: ${url}`)
		await response.arrayBuffer()
	}
	for (const file of files) {
		for (const query of ['', '?raw', '?url', '?import', '?worker&import']) {
			const url = `/${path.basename(fixture)}/${file}${query}`
			const response = await fetch(base + url)
			const body = await response.text()
			assert.equal(body.includes(marker), false, `Sensitive file content must not leak: ${url}`)
			assert.equal(response.status, 403, `Sensitive file must be blocked: ${url}`)
		}
	}
	const externalUrl = `/@fs${path.join(external, 'canary.txt')}`
	// A worker request must not make an outside file accessible afterwards.
	for (const query of ['?worker&import', '']) {
		const response = await fetch(base + externalUrl + query)
		assert.equal((await response.text()).includes(marker), false)
		assert.equal(response.status, 403)
	}
})
