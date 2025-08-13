import fs from "fs";
import path from "path";
import Ajv from "ajv";
import addFormats from "ajv-formats";

const ajv = new Ajv({ strict: true, allErrors: true });
addFormats(ajv);
ajv.addMetaSchema({ $id: "https://json-schema.org/draft/2020-12/schema", $schema: "https://json-schema.org/draft/2020-12/schema", type: ["object","boolean"] });

const schemaPath = path.join(process.cwd(), "schemas", "token_introspection.schema.json");
const schema = JSON.parse(fs.readFileSync(schemaPath, "utf-8"));
const validate = ajv.compile(schema);

const file = path.join(process.cwd(), "examples", "reports", "token_introspection_example.json");
const data = JSON.parse(fs.readFileSync(file, "utf-8"));
if (!validate(data)) {
  console.error("Token introspection example invalid:", validate.errors);
  process.exit(1);
} else {
  console.log("Token introspection example OK.");
}
