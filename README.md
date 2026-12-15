# Node.JS API for the [fmk-dosis-til-tekst-ts](https://github.com/trifork/fmk-dosis-til-tekst-ts) component

This project exposes an API that calls the [fmk-dosis-til-tekst-ts](https://github.com/trifork/fmk-dosis-til-tekst-ts)
library.

## Run locally

Use Node.js 26. From the project directory, install dependencies, generate the OpenAPI specification and routes, and start the API.

```sh
npm ci
npm run build
npm start
```

The API listens on port 8000 by default. Open [Swagger UI](http://localhost:8000/docs) for endpoint descriptions and request and response examples. Use **Try it out** to send an example request. Check that the server is responding at [`/health`](http://localhost:8000/health).

For development, use `npm run dev` after the initial build to restart the server automatically when source files change. Run `npm run generate:tsoa` after changing endpoint annotations or DTOs.

## Example requests

Both PowerShell requests return the Danish short text `1 tablet morgen`.

### Convert a legacy FMK dosage

Send the dosage inside the `dosage` property.

```powershell
$legacy = @'
{
  "dosage": {
    "structures": {
      "unitOrUnits": { "unitSingular": "tablet", "unitPlural": "tabletter" },
      "structures": [{
        "iterationInterval": 1,
        "startDate": "2025-01-01",
        "days": [{
          "dayNumber": 1,
          "allDoses": [{ "type": "MorningDoseWrapper", "doseQuantity": 1, "isAccordingToNeed": false }]
        }]
      }]
    }
  }
}
'@
Invoke-RestMethod 'http://localhost:8000/convertShortText' -Method Post -ContentType 'application/json' -Body $legacy
```

### Render an FMK 1.6.0 dosage

Send the dosage object directly and use `oneLine=true` to request short text.

```powershell
$dosage = @'
{
  "UnitTexts": { "Singular": "tablet", "Plural": "tabletter" },
  "DosagePeriod": [{
    "Fixed": {
      "IterationInterval": 1,
      "Day": [{
        "Index": 1,
        "Dosage": { "PartOfDayDosage": { "Morning": { "Quantity": 1 } } }
      }]
    }
  }]
}
'@
Invoke-RestMethod 'http://localhost:8000/renderDosage?oneLine=true' -Method Post -ContentType 'application/json' -Body $dosage
```

For GET variants that take `dosageJson`, send a single URL-encoded JSON object. Use the dosage object itself for both FMK versions. With legacy dosages, use the object inside the POST body's `dosage` property.

Field validation failures return a `422` JSON response with a `message` and `details` keyed by field path, even when the successful response is plain text or HTML.

## OpenAPI documentation

Run `npm run generate:tsoa` to regenerate the OpenAPI specification at `src/generated/swagger.json`. The build also runs this command. Edit the tsoa annotations in `src/controllers/DosisTilTekstController.ts` and the model descriptions in `src/models` to update the documentation.

Run `npm test` after building to check the documented examples against the API. The tests start their own server in the `Europe/Copenhagen` timezone and compare the status, content type and body. The Maven test phase runs these checks in CI.

## Run ESLint
1. run `npm run eslint` in the terminal

The linter reports any errors.
