/**
 * Trusted server-side setup script for Firebase Auth demo accounts, RTDB UID allowlists, and RTDB rules.
 *
 * Prerequisites:
 *   1. Download a Firebase Service Account JSON key (stored OUTSIDE Git).
 *   2. Set GOOGLE_APPLICATION_CREDENTIALS=C:\path\to\service-account.json
 *   3. Run: node scripts/setup-firebase-roles.mjs
 *      (Optional: add --deploy-rules to also publish database.rules.json to RTDB.)
 *
 * Safety:
 * - Preserves all existing portfolio RTDB data, Storage objects, and existing UIDs.
 * - Looks up farid@admin.in and farid@learner.in before creating to prevent duplicate accounts.
 * - Patches /adminConfig/adminUids.json and /learnerConfig/learnerUids.json without overwriting siblings.
 * - Never prints passwords, tokens, or private keys.
 */
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

function parseCredentials(filePath) {
  const text = fs.readFileSync(filePath, 'utf8')
  const sections = {}
  let current = null
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (line === 'ADMIN ACCOUNT' || line === 'LEARNER ACCOUNT') {
      current = line
      sections[current] = {}
      continue
    }
    if (!current || !line.includes(':')) continue
    const idx = line.indexOf(':')
    const key = line.slice(0, idx).trim().toLowerCase()
    const val = line.slice(idx + 1).trim()
    sections[current][key] = val
  }
  return sections
}

function readEnvLocal(envPath) {
  if (!fs.existsSync(envPath)) return {}
  const out = {}
  for (const raw of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#') || !line.includes('=')) continue
    const idx = line.indexOf('=')
    out[line.slice(0, idx).trim()] = line.slice(idx + 1).trim()
  }
  return out
}

function base64url(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
}

async function getGoogleAccessToken(sa) {
  const now = Math.floor(Date.now() / 1000)
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))
  const payload = base64url(
    JSON.stringify({
      iss: sa.client_email,
      scope: [
        'https://www.googleapis.com/auth/identitytoolkit',
        'https://www.googleapis.com/auth/firebase.database',
        'https://www.googleapis.com/auth/userinfo.email',
      ].join(' '),
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  )
  const signingInput = `${header}.${payload}`
  const signer = crypto.createSign('RSA-SHA256')
  signer.update(signingInput)
  const signature = base64url(signer.sign(sa.private_key))
  const assertion = `${signingInput}.${signature}`

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  })
  const json = await res.json()
  if (!res.ok) {
    throw new Error(`OAuth token exchange failed: HTTP ${res.status}`)
  }
  return json.access_token
}

async function lookupUserByEmail(idToolkitBase, accessToken, email) {
  const res = await fetch(`${idToolkitBase}/accounts:lookup`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email: [email] }),
  })
  if (!res.ok) {
    throw new Error(`Account lookup failed: HTTP ${res.status}`)
  }
  const json = await res.json()
  return json?.users?.[0] || null
}

async function createUser(idToolkitBase, accessToken, email, password) {
  const res = await fetch(`${idToolkitBase}/accounts`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      password,
      emailVerified: true,
    }),
  })
  if (!res.ok) {
    throw new Error(`User creation failed for ${email}: HTTP ${res.status}`)
  }
  const json = await res.json()
  return json.localId
}

async function setUserPassword(idToolkitBase, accessToken, uid, password) {
  const res = await fetch(`${idToolkitBase}/accounts:update`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      localId: uid,
      password,
    }),
  })
  if (!res.ok) {
    throw new Error(`Password update failed for UID ${uid}: HTTP ${res.status}`)
  }
}

async function main() {
  const saPath = process.env.GOOGLE_APPLICATION_CREDENTIALS
  if (!saPath || !fs.existsSync(saPath)) {
    throw new Error(
      'Set GOOGLE_APPLICATION_CREDENTIALS to a downloaded Firebase Service Account JSON file.'
    )
  }

  const sa = JSON.parse(fs.readFileSync(saPath, 'utf8'))
  const envLocal = readEnvLocal(path.join(process.cwd(), '.env.local'))
  const expectedProjectId =
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || envLocal.NEXT_PUBLIC_FIREBASE_PROJECT_ID
  if (expectedProjectId && sa.project_id !== expectedProjectId) {
    throw new Error(
      `Service account project_id (${sa.project_id}) does not match NEXT_PUBLIC_FIREBASE_PROJECT_ID (${expectedProjectId}).`
    )
  }

  const credsPath = path.join(process.cwd(), 'demo-credentials.txt')
  const creds = fs.existsSync(credsPath) ? parseCredentials(credsPath) : {}

  const adminEmail = creds['ADMIN ACCOUNT']?.email || 'farid@admin.in'
  const adminPassword = creds['ADMIN ACCOUNT']?.password || ''
  const learnerEmail = creds['LEARNER ACCOUNT']?.email || 'farid@learner.in'
  const learnerPassword = creds['LEARNER ACCOUNT']?.password || ''

  const inspectOnly = process.argv.includes('--inspect-only')
  const deployRules = process.argv.includes('--deploy-rules')
  const accessToken = await getGoogleAccessToken(sa)
  const projectId = sa.project_id
  const idToolkitBase = `https://identitytoolkit.googleapis.com/v1/projects/${projectId}`

  const existingAdmin = await lookupUserByEmail(idToolkitBase, accessToken, adminEmail)
  const existingLearner = await lookupUserByEmail(idToolkitBase, accessToken, learnerEmail)

  console.log(
    'Admin lookup:',
    adminEmail,
    existingAdmin ? `EXISTS (uid=${existingAdmin.localId})` : 'NOT FOUND'
  )
  console.log(
    'Learner lookup:',
    learnerEmail,
    existingLearner ? `EXISTS (uid=${existingLearner.localId})` : 'NOT FOUND'
  )

  if (inspectOnly) return

  if (!existingAdmin && (!adminPassword || adminPassword.startsWith('[') || adminPassword.length < 6)) {
    throw new Error('Provide ADMIN ACCOUNT password (6+ chars) in demo-credentials.txt.')
  }
  if (!existingLearner && (!learnerPassword || learnerPassword.startsWith('[') || learnerPassword.length < 6)) {
    throw new Error('Provide LEARNER ACCOUNT password (6+ chars) in demo-credentials.txt.')
  }

  const adminUid = existingAdmin
    ? existingAdmin.localId
    : await createUser(idToolkitBase, accessToken, adminEmail, adminPassword)

  if (existingAdmin && adminPassword && !adminPassword.startsWith('[') && adminPassword.length >= 6) {
    await setUserPassword(idToolkitBase, accessToken, adminUid, adminPassword)
  }

  const learnerUid = existingLearner
    ? existingLearner.localId
    : await createUser(idToolkitBase, accessToken, learnerEmail, learnerPassword)

  if (existingLearner && learnerPassword && !learnerPassword.startsWith('[') && learnerPassword.length >= 6) {
    await setUserPassword(idToolkitBase, accessToken, learnerUid, learnerPassword)
  }

  const dbUrl = (
    process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL ||
    envLocal.NEXT_PUBLIC_FIREBASE_DATABASE_URL ||
    `https://${projectId}-default-rtdb.firebaseio.com`
  ).replace(/\/+$/, '')

  const adminCfgRes = await fetch(
    `${dbUrl}/adminConfig/adminUids.json?access_token=${encodeURIComponent(accessToken)}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [adminUid]: true }),
    }
  )
  if (!adminCfgRes.ok) {
    throw new Error(`RTDB adminUids update failed: HTTP ${adminCfgRes.status}`)
  }

  const learnerCfgRes = await fetch(
    `${dbUrl}/learnerConfig/learnerUids.json?access_token=${encodeURIComponent(accessToken)}`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ [learnerUid]: true }),
    }
  )
  if (!learnerCfgRes.ok) {
    throw new Error(`RTDB learnerUids update failed: HTTP ${learnerCfgRes.status}`)
  }

  // Enforce strict mutual exclusion: remove any cross-role entries if present
  if (learnerUid !== adminUid) {
    await fetch(
      `${dbUrl}/adminConfig/adminUids/${encodeURIComponent(learnerUid)}.json?access_token=${encodeURIComponent(accessToken)}`,
      { method: 'DELETE' }
    )
    await fetch(
      `${dbUrl}/learnerConfig/learnerUids/${encodeURIComponent(adminUid)}.json?access_token=${encodeURIComponent(accessToken)}`,
      { method: 'DELETE' }
    )
  }

  if (deployRules) {
    const rulesPath = path.join(process.cwd(), 'database.rules.json')
    const rulesBody = fs.readFileSync(rulesPath, 'utf8')
    const rulesRes = await fetch(
      `${dbUrl}/.settings/rules.json?access_token=${encodeURIComponent(accessToken)}`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: rulesBody,
      }
    )
    if (!rulesRes.ok) {
      throw new Error(`RTDB rules deployment failed: HTTP ${rulesRes.status}`)
    }
    console.log('Deployed database.rules.json to', dbUrl)
  }

  console.log('Verified Admin UID:', adminUid, existingAdmin ? '(existing)' : '(created)')
  console.log('Verified Learner UID:', learnerUid, existingLearner ? '(existing)' : '(created)')
}

main().catch((err) => {
  console.error(err.message)
  process.exit(1)
})
