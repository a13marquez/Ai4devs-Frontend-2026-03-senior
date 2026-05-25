import { readFileSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const schemaPath = join(__dirname, '..', '..', 'backend', 'prisma', 'schema.prisma')
const outputPath = join(__dirname, '..', 'src', 'types', 'generated.ts')

const schema = readFileSync(schemaPath, 'utf-8')

const modelBlocks = schema.match(/model \w+ {[^}]*}/g) || []

const prismaToTS = {
  Int: 'number',
  String: 'string',
  Boolean: 'boolean',
  DateTime: 'string',
  Float: 'number',
}

function parseModel(modelBlock) {
  const nameMatch = modelBlock.match(/model (\w+) {/)
  if (!nameMatch) return null
  const name = nameMatch[1]
  const fieldLines = modelBlock.split('\n').filter(line => line.trim() && /^\s+\w+/.test(line) && !line.includes('@relation') && !line.includes('@id') && !line.trim().startsWith('@@'))

  const fields = []
  for (const line of fieldLines) {
    const trimmed = line.trim()
    const parts = trimmed.split(/\s+/)
    if (parts.length < 2) continue
    const fieldName = parts[0]
    const rawType = parts[1]
    const isOptional = trimmed.includes('?')
    const baseType = rawType.replace('?', '')

    if (baseType === baseType.toLowerCase() && baseType !== 'int' && baseType !== 'float' && baseType !== 'boolean' && baseType !== 'string' && baseType !== 'datetime') continue

    const normalized = baseType.charAt(0).toUpperCase() + baseType.slice(1).toLowerCase()
    const matchedKey = Object.keys(prismaToTS).find(k => k.toLowerCase() === normalized.toLowerCase())
    const tsType = matchedKey ? prismaToTS[matchedKey] : baseType
    fields.push({ name: fieldName, type: tsType, optional: isOptional })
  }
  return { name, fields }
}

const models = modelBlocks.map(parseModel).filter(Boolean)
models.sort((a, b) => a.name.localeCompare(b.name))

let output = '// Auto-generated from prisma schema. Do not edit.\n\n'

for (const model of models) {
  output += `export interface ${model.name} {\n`
  for (const field of model.fields) {
    const opt = field.optional ? '?' : ''
    output += `  ${field.name}${opt}: ${field.type}\n`
  }
  output += '}\n\n'
}

writeFileSync(outputPath, output, 'utf-8')
console.log(`Generated types for ${models.length} models → ${outputPath}`)
