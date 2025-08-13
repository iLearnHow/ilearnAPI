import fs from "fs";
import path from "path";
import Ajv from "ajv";
import addFormats from "ajv-formats";
import { glob } from "glob";

const ajv = new Ajv({ strict: true, allErrors: true });
addFormats(ajv);
// Ensure meta-schema present for 2020-12
ajv.addMetaSchema({ $id: "https://json-schema.org/draft/2020-12/schema", $schema: "https://json-schema.org/draft/2020-12/schema", type: ["object","boolean"] });

const schemaPath = path.join(process.cwd(), "schemas", "reports", "usage.schema.json");
const schema = JSON.parse(fs.readFileSync(schemaPath, "utf-8"));
const validate = ajv.compile(schema);

const samples = glob.sync("examples/reports/usage_*.json", { absolute: true });
let ok = true;
for (const file of samples) {
  const data = JSON.parse(fs.readFileSync(file, "utf-8"));
  const valid = validate(data);
  if (!valid) {
    console.error(`Report invalid: ${file}`, validate.errors);
    ok = false;
  } else {
    console.log(`Report OK: ${path.basename(file)}`);
  }
}
if (!ok) process.exit(1);
