import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';
import spec from '../target/js/generated/swagger.json' with { type: 'json' };

// Render the example dates in the same timezone as the deployed API.
process.env.TZ = 'Europe/Copenhagen';
process.env.PORT = '0';
const { server } = await import('../target/js/index.js');

let baseUrl;

before(async () => {
    if (!server.listening) await once(server, 'listening');
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    if (!server?.listening) return;
    await new Promise((resolve, reject) => {
        server.close(error => error ? reject(error) : resolve());
    });
});

function exampleRequest(path, operation) {
    const url = new URL(path, baseUrl);
    for (const parameter of operation.parameters ?? []) {
        const { name, required, example } = parameter.$ref
            ? spec.components.parameters[parameter.$ref.split('/').at(-1)]
            : parameter;
        if (required) assert.notEqual(example, undefined, `Missing example for ${name}`);
        if (example === undefined) continue;

        for (const value of [example].flat()) {
            url.searchParams.append(name, String(value));
        }
    }

    const body = operation.requestBody?.content['application/json']?.example;
    if (operation.requestBody?.required) assert.notEqual(body, undefined, 'Missing request body example');
    return { url, body: structuredClone(body) };
}

function send(url, method, body) {
    return fetch(url, {
        method,
        headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
        body,
        signal: AbortSignal.timeout(5000)
    });
}

async function assertResponse(response, status, contentType, expected) {
    const actualType = response.headers.get('content-type');
    const actualBody = await response.text();
    assert.equal(response.status, status, actualBody);
    assert.equal(contentType.includes(';') ? actualType : actualType?.split(';')[0], contentType);
    assert.deepEqual(contentType === 'application/json' ? JSON.parse(actualBody) : actualBody, expected);
}

function documentedValidationError(operation) {
    const { schema, examples } = operation.responses['422'].content['application/json'];
    assert.equal(schema.$ref, '#/components/schemas/ValidationErrorDTO');
    const [example] = Object.values(examples);
    return example.value;
}

for (const [path, methods] of Object.entries(spec.paths)) {
    for (const [method, operation] of Object.entries(methods)) {
        const label = `${method.toUpperCase()} ${path}`;
        for (const [contentType, { examples }] of Object.entries(operation.responses['200'].content)) {
            test(`${label} matches its ${contentType} success examples`, async () => {
                assert.ok(Object.keys(examples ?? {}).length > 0, 'Missing response example');
                for (const { value } of Object.values(examples)) {
                    const { url, body } = exampleRequest(path, operation);
                    if (contentType.startsWith('text/html')) url.searchParams.set('html', 'true');
                    await assertResponse(await send(url, method, JSON.stringify(body)), 200, contentType, value);
                }
            });
        }

        if (path === '/health') continue;

        test(`${label} matches its documented 422 response`, async () => {
            const { url, body } = exampleRequest(path, operation);
            if (path === '/getDosageProposalResult') {
                if (body) body.dosageProposalVersion = 'invalid';
                else url.searchParams.set('dosageProposalVersion', 'invalid');
            } else if (path.startsWith('/renderDosage')) {
                url.searchParams.set('oneLine', 'maybe');
            } else {
                if (body) body.dosage.structures = true;
                else url.searchParams.set('dosageJson', JSON.stringify({ structures: true }));
            }
            await assertResponse(await send(url, method, JSON.stringify(body)), 422, 'application/json', documentedValidationError(operation));
        });
    }
}

