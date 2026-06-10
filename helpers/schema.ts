import Ajv from 'ajv';
import { createSchema } from 'genson-js';
import * as fs from 'fs';
import * as path from 'path';
import { expect } from '@playwright/test';

const ajv = new Ajv({ allErrors: false });

/**
 * Validates a response body against a stored JSON Schema.
 *
 * On the first run (or whenever `generate = true`) the schema is inferred
 * from the actual response body using genson-js and saved to disk.
 * On all subsequent runs the saved schema is loaded and used for validation.
 *
 * Schema files live in `.api/<schemaName>_schema.json` next to the project root.
 *
 * @param body        Parsed JSON response body
 * @param schemaName  Unique name used to locate the schema file
 * @param generate    Set to `true` once to regenerate the schema from a known-good response
 */
export function validateJsonSchema(
  body: unknown,
  schemaName: string,
  generate = false,
): void {
  const schemaDir = path.resolve(process.cwd(), '.api');
  const schemaPath = path.join(schemaDir, `${schemaName}_schema.json`);

  if (generate || !fs.existsSync(schemaPath)) {
    fs.mkdirSync(schemaDir, { recursive: true });
    const generated = createSchema(body);
    fs.writeFileSync(schemaPath, JSON.stringify(generated, null, 2), 'utf8');
    console.log(`[schema] Generated and saved: ${schemaPath}`);
  }

  const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8')) as object;
  const validate = ajv.compile(schema);
  const valid = validate(body);

  if (!valid) {
    console.error('[schema] Validation errors:', validate.errors);
    console.error('[schema] Response body:', JSON.stringify(body, null, 2));
  }

  expect(valid, `JSON schema "${schemaName}" validation failed: ${JSON.stringify(validate.errors)}`).toBe(true);
}
