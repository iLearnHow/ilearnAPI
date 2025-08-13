import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { glob } from 'glob';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import SwaggerParser from '@apidevtools/swagger-parser';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function log(msg) {
	process.stdout.write(msg + '\n');
}
function logErr(msg) {
	process.stderr.write(msg + '\n');
}

function parseArgs() {
	const args = process.argv.slice(2);
	const result = { schemasDir: null, openapiPath: null };
	for (let i = 0; i < args.length; i++) {
		if (args[i] === '--schemas') {
			result.schemasDir = args[i + 1];
			i++;
		} else if (args[i] === '--openapi') {
			result.openapiPath = args[i + 1];
			i++;
		}
	}
	return result;
}

async function validateSchemas(schemasDir) {
	if (!schemasDir) return { ok: true };
	const absoluteDir = path.isAbsolute(schemasDir) ? schemasDir : path.join(process.cwd(), schemasDir);
	const files = await glob('**/*.schema.json', { cwd: absoluteDir, absolute: true });
	if (files.length === 0) {
		log('No JSON Schema files found.');
		return { ok: true };
	}
	const ajv = new Ajv({ strict: true, allErrors: true, allowUnionTypes: true });
	// Ensure 2020-12 meta-schema is available for offline validation
	ajv.addMetaSchema({
		$id: 'https://json-schema.org/draft/2020-12/schema',
		$schema: 'https://json-schema.org/draft/2020-12/schema',
		type: ['object', 'boolean']
	});
	addFormats(ajv);
	let ok = true;
	for (const file of files) {
		try {
			const text = fs.readFileSync(file, 'utf-8');
			const json = JSON.parse(text);
			ajv.compile(json);
			log(`Schema OK: ${path.relative(process.cwd(), file)}`);
		} catch (err) {
			ok = false;
			logErr(`Schema ERROR: ${path.relative(process.cwd(), file)} -> ${err.message}`);
		}
	}
	return { ok };
}

async function validateOpenAPI(openapiPath) {
	if (!openapiPath) return { ok: true };
	const absolute = path.isAbsolute(openapiPath) ? openapiPath : path.join(process.cwd(), openapiPath);
	try {
		await SwaggerParser.validate(absolute);
		log(`OpenAPI OK: ${path.relative(process.cwd(), absolute)}`);
		return { ok: true };
	} catch (err) {
		logErr(`OpenAPI ERROR: ${err.message}`);
		return { ok: false };
	}
}

(async () => {
	const { schemasDir, openapiPath } = parseArgs();
	const s = await validateSchemas(schemasDir);
	const o = await validateOpenAPI(openapiPath);
	if (!s.ok || !o.ok) {
		process.exit(1);
	}
	log('All validations passed.');
})();
