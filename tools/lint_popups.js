import fs from "fs";
import path from "path";
import { glob } from "glob";
import Ajv from "ajv";
import addFormats from "ajv-formats";

const ajv = new Ajv({ strict: true, allErrors: true });
// Add meta-schema so popup schemas referencing draft 2020-12 validate cleanly
ajv.addMetaSchema({ $id: 'https://json-schema.org/draft/2020-12/schema', $schema: 'https://json-schema.org/draft/2020-12/schema', type: ['object','boolean'] });
addFormats(ajv);

function loadPopupSchemas(dir) {
	const schemas = {};
	const files = glob.sync("**/*.schema.json", { cwd: dir, absolute: true });
	for (const file of files) {
		const raw = fs.readFileSync(file, "utf-8");
		const json = JSON.parse(raw);
		const id = path.basename(file).replace(/\.schema\.json$/, "");
		schemas[id] = ajv.compile(json);
	}
	return schemas;
}

function lintManifest(manifestPath, validators) {
	const raw = fs.readFileSync(manifestPath, "utf-8");
	const manifest = JSON.parse(raw);
	let ok = true;
	for (const slide of manifest.slides || []) {
		const tpl = slide.popup_template_id;
		if (!tpl) continue;
		const validate = validators[tpl];
		if (!validate) {
			console.error(`Unknown popup_template_id '${tpl}' in ${manifestPath}`);
			ok = false;
			continue;
		}
		const valid = validate(slide.popup_payload || {});
		if (!valid) {
			console.error(`Popup payload invalid for template '${tpl}' in ${manifestPath}:`, validate.errors);
			ok = false;
		}
	}
	return ok;
}

(function main() {
	const popupDir = path.join(process.cwd(), "schemas", "popup");
	const validators = loadPopupSchemas(popupDir);
	const manifests = glob.sync("examples/manifests/*.json", { absolute: true });
	let ok = true;
	for (const m of manifests) {
		ok = lintManifest(m, validators) && ok;
	}
	if (!ok) {
		process.exit(1);
	} else {
		console.log("Popup lint passed.");
	}
})();