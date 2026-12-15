import { type Request as ExpressRequest } from 'express';
import { DosageType, type DosageProposalXML, type DosageV2 } from 'fmk-dosis-til-tekst-ts';
import { Body, Controller, Example, Get, Post, Produces, Queries, Query, Request, Response, Route, Tags } from 'tsoa';
import { type DateFormattedString } from '../models/request/DateFormattedString.js';
import { type DosageWrapperDTO } from '../models/request/DosageWrapperDTO.js';
import { type DosageWrapperWithMaxLengthDTO } from '../models/request/DosageWrapperWithMaxLengthDTO.js';
import { type DosageWrapperWithOptionsAndMaxLengthDTO } from '../models/request/DosageWrapperWithOptionsAndMaxLengthDTO.js';
import { type DosageWrapperWithOptionsDTO } from '../models/request/DosageWrapperWithOptionsDTO.js';
import { type GetDosageProposalResultDTO } from '../models/request/GetDosageProposalResultDTO.js';
import type { RenderDosageGETOptions, RenderDosageOptions } from '../models/request/RenderDosageOptions.js';
import { TextOption } from '../models/request/TextOption.js';
import type DosageProposalDTO from '../models/response/DosageProposalDTO.js';
import type { DailyDosisDTO } from '../models/response/DailyDosisDTO.js';
import { DosageTranslationCombinedDTO } from '../models/response/DosageTranslationCombinedDTO.js';
import { DosisTilTekstService } from '../services/DosisTilTekstService.js';
import type { DosageRenditionCombinedDTO } from '../models/response/DosageRenditionCombinedDTO.js';
import type { ValidationErrorDTO } from '../models/response/ValidationErrorDTO.js';
import {
    dailyDoseExample, getProposalExample, legacyCombinedExample, legacyLongText,
    postProposalExample, renderCombinedExample, shortText
} from './dosageResponseExamples.js';
import {
    legacyValidationExample, proposalGetValidationExample, proposalPostValidationExample,
    renderValidationExample, validationErrorDescription
} from './requestErrorExamples.js';

@Route('')
export class DosisTilTekstController extends Controller {

    /**
     * Check whether the API process is responding.
     *
     * @summary Check API health
     * @returns The status of the API process.
     */
    @Tags('Health')
    @Example({ status: 'OK' })
    @Get('/health')
    @Produces("application/json")
    public health(): { status: string } {
        return new DosisTilTekstService().health();
    }

    /**
     * Render an FMK 1.6.0 dosage as both short single-line and detailed multiline text, for the full dosage and each period. Set `html=true` to render both values as HTML inside the JSON response. `maxLength` applies to the short text and defaults to 70 characters. The endpoint always attempts both forms regardless of `oneLine`.
     *
     * @summary Render both FMK 1.6.0 dosage text forms
     * @returns The full and per-period text renderings as JSON.
     * @param requestBody The FMK 1.6.0 dosage object. Send it directly as the JSON body.
     * @example requestBody {"UnitTexts":{"Singular":"tablet","Plural":"tabletter"},"DosagePeriod":[{"Fixed":{"IterationInterval":1,"Day":[{"Index":1,"Dosage":{"PartOfDayDosage":{"Morning":{"Quantity":1}}}}]}}]}
     */
    @Tags('Text rendering – FMK 1.6.0')
    @Example(renderCombinedExample)
    @Response<ValidationErrorDTO>(422, validationErrorDescription, renderValidationExample, 'application/json')
    @Post('/renderDosageCombined')
    @Produces("application/json")
    public postRenderDosageCombined(@Body() requestBody: DosageV2, @Queries() options: RenderDosageOptions): DosageRenditionCombinedDTO | null {
        return new DosisTilTekstService().renderDosageCombined(requestBody, options);
    }

    /**
     * Render an FMK 1.6.0 dosage as both short single-line and detailed multiline text, for the full dosage and each period. Set `html=true` to render both values as HTML inside the JSON response. `maxLength` applies to the short text and defaults to 70 characters. The endpoint always attempts both forms regardless of `oneLine`.
     *
     * Use this variant when you want a cacheable request.
     *
     * @summary Render both FMK 1.6.0 dosage text forms
     * @returns The full and per-period text renderings as JSON.
     */
    @Tags('Text rendering – FMK 1.6.0')
    @Example(renderCombinedExample)
    @Response<ValidationErrorDTO>(422, validationErrorDescription, renderValidationExample, 'application/json')
    @Get('/renderDosageCombined')
    @Produces("application/json")
    public getRenderDosageCombined(@Queries() queries: RenderDosageGETOptions): DosageRenditionCombinedDTO | null {
        // GET requests are rerouted to POST For this path in order to make use of TSOA payload validation
        return null;
    }

    /**
     * Render an FMK 1.6.0 dosage as detailed multiline text by default. Use `oneLine=true` for a compact rendering or `html=true` for HTML. When the requested one-line form is unavailable, the response body is empty.
     * The plain-text example uses `oneLine=true`. With `html=true`, the same dosage is rendered as an HTML fragment with a `d2t` CSS class.
     *
     * @summary Render one FMK 1.6.0 dosage text form
     * @returns Rendered dosage text. The content type is `text/plain` by default and `text/html` when `html=true`.
     * @param requestBody The FMK 1.6.0 dosage object. Send it directly as the JSON body.
     * @example requestBody {"UnitTexts":{"Singular":"tablet","Plural":"tabletter"},"DosagePeriod":[{"Fixed":{"IterationInterval":1,"Day":[{"Index":1,"Dosage":{"PartOfDayDosage":{"Morning":{"Quantity":1}}}}]}}]}
     */
    @Tags('Text rendering – FMK 1.6.0')
    @Example(shortText, '1 tablet in the morning')
    @Response<ValidationErrorDTO>(422, validationErrorDescription, renderValidationExample, 'application/json')
    @Post('/renderDosage')
    @Produces("text/plain; charset=utf-8")
    @Produces("text/html; charset=utf-8")
    public postRenderDosage(@Request() req: ExpressRequest, @Body() requestBody: DosageV2, @Queries() options: RenderDosageOptions): string {
        const result = new DosisTilTekstService().renderDosage(requestBody, options);

        const contentType = options?.html
            ? "text/html; charset=utf-8"
            : "text/plain; charset=utf-8";

        req.res?.header("Content-Type", contentType);
        req.res?.send(result);
        return "";
    }

    /**
     * Render an FMK 1.6.0 dosage as detailed multiline text by default. Use `oneLine=true` for a compact rendering or `html=true` for HTML. When the requested one-line form is unavailable, the response body is empty.
     * The plain-text example uses `oneLine=true`. With `html=true`, the same dosage is rendered as an HTML fragment with a `d2t` CSS class.
     *
     * Use this variant when you want a cacheable request.
     *
     * @summary Render one FMK 1.6.0 dosage text form
     * @returns Rendered dosage text. The content type is `text/plain` by default and `text/html` when `html=true`.
     */
    @Tags('Text rendering – FMK 1.6.0')
    @Example(shortText, '1 tablet in the morning')
    @Response<ValidationErrorDTO>(422, validationErrorDescription, renderValidationExample, 'application/json')
    @Get('/renderDosage')
    @Produces("text/plain; charset=utf-8")
    @Produces("text/html; charset=utf-8")
    public getRenderDosage(@Request() req: ExpressRequest, @Queries() queries: RenderDosageOptions): string {
        // GET requests are rerouted to POST For this path in order to make use of TSOA payload validation
        return "";
    }

    /**
     * Generate an FMK dosage XML snippet and Danish dosage texts from a dosage proposal.
     * For multiple periods, wrap each period's value in braces in `type`, `iteration` and `mapping`, for example `type={M+M+A+N}{PN}`. Supply the dates in the same order.
     *
     * @summary Generate FMK dosage XML and texts
     * @returns JSON containing the XML snippet in `_xml` and the short and long dosage translations.
     * @param requestBody Dosage proposal fields, period dates and target FMK XML version.
     * @example requestBody {"type":"PN","iteration":"1","mapping":"1","unitTextSingular":"tablet","unitTextPlural":"tabletter","beginDates":["2025-01-01"],"endDates":["2025-01-10"],"fmkversion":"FMK146","dosageProposalVersion":1,"supplementaryText":"tages med vand","shortTextMaxLength":70}
     */
    @Tags('Dosage proposals')
    @Example(postProposalExample)
    @Response<ValidationErrorDTO>(422, validationErrorDescription, proposalPostValidationExample, 'application/json')
    @Post('/getDosageProposalResult')
    @Produces("application/json")
    public postGetDosageProposalResult(@Body() requestBody: GetDosageProposalResultDTO): DosageProposalXML {
        return new DosisTilTekstService().getDosageProposalResult(requestBody);
    }

    /**
     * Generate an FMK dosage XML snippet and Danish dosage texts from a dosage proposal.
     * For multiple periods, wrap each period's value in braces in `type`, `iteration` and `mapping`, for example `type={M+M+A+N}{PN}`. Supply the dates in the same order.
     *
     * @summary Generate FMK dosage XML and texts
     * @returns JSON containing the XML snippet in `xml` and the short and long dosage translations.
     * @param type Proposal type. Use `M+M+A+N` for morning, noon, evening and night, a type such as `1 daglig` for daily dosing, or `PN` for as-needed dosing.
     * @example type "PN"
     * @param iteration Repeat interval in days, supplied as proposal text. `1` means every day.
     * @example iteration "1"
     * @param mapping Encoded dose quantities from the proposal. For example, `1` supplies one unit for the example `PN` proposal.
     * @example mapping "1"
     * @param unitTextSingular Singular dosage unit text.
     * @example unitTextSingular "tablet"
     * @param unitTextPlural Plural dosage unit text.
     * @example unitTextPlural "tabletter"
     * @param beginDates Start date for each period, in `YYYY-MM-DD` format and in period order. Repeat the query parameter for multiple dates.
     * @example beginDates ["2025-01-01"]
     * @param endDates End dates in the same order as `beginDates`. Use `YYYY-MM-DD` and repeat the query parameter for multiple dates. An empty value can mark a period with no end date.
     * @example endDates ["2025-01-10"]
     * @param fmkversion Target FMK XML version. Supported values include `FMK144`, `FMK144E2`, `FMK144E4`, `FMK146`, `FMK146E2` and `FMK160`.
     * @example fmkversion "FMK146"
     * @param dosageProposalVersion Proposal format version. Use `1`.
     * @example dosageProposalVersion 1
     * @param supplementaryText Additional instructions to include in the dosage.
     * @example supplementaryText "tages med vand"
     * @param shortTextMaxLength Maximum number of characters in the short text. Defaults to 70.
     * @example shortTextMaxLength 70
     * @isInt dosageProposalVersion
     * @isInt shortTextMaxLength
     */
    @Tags('Dosage proposals')
    @Example(getProposalExample)
    @Response<ValidationErrorDTO>(422, validationErrorDescription, proposalGetValidationExample, 'application/json')
    @Get('/getDosageProposalResult')
    @Produces("application/json")
    public getGetDosageProposalResult(
        @Query() type: string,
        @Query() iteration: string,
        @Query() mapping: string,
        @Query() unitTextSingular: string,
        @Query() unitTextPlural: string,
        @Query() beginDates: DateFormattedString[],
        @Query() fmkversion: string,
        @Query() dosageProposalVersion: number,
        @Query() supplementaryText?: string,
        @Query() endDates?: DateFormattedString[],
        @Query() shortTextMaxLength?: number
    ): DosageProposalDTO {
        const result = new DosisTilTekstService().getDosageProposalResult({
            type,
            iteration,
            mapping,
            unitTextSingular,
            unitTextPlural,
            beginDates,
            fmkversion,
            dosageProposalVersion,
            supplementaryText,
            endDates,
            shortTextMaxLength
        });

        const mappedResult: DosageProposalDTO = {
            xml: result.getXml(),
            shortDosageTranslation: result.getShortDosageTranslation(),
            longDosageTranslation: result.getLongDosageTranslation()
        };

        return mappedResult;
    }

    /**
     * Convert a legacy FMK dosage to short and long Danish text and calculate the average daily dose. The response includes a result for the full dosage and a result for each structured period. The short text can be `null`.
     *
     * @summary Convert a legacy dosage into both text forms
     * @returns The complete conversion and the conversions for individual periods.
     * @param requestBody Legacy dosage inside the `dosage` property.
     * @example requestBody {"dosage":{"structures":{"unitOrUnits":{"unitSingular":"tablet","unitPlural":"tabletter"},"structures":[{"iterationInterval":1,"startDate":"2025-01-01","days":[{"dayNumber":1,"allDoses":[{"type":"MorningDoseWrapper","doseQuantity":1,"isAccordingToNeed":false}]}]}]}},"options":"STANDARD"}
     */
    @Tags('Text conversion – legacy')
    @Example(legacyCombinedExample)
    @Response<ValidationErrorDTO>(422, validationErrorDescription, legacyValidationExample, 'application/json')
    @Post('/convertCombined')
    @Produces("application/json")
    public postConvertCombined(@Body() requestBody: DosageWrapperWithOptionsDTO): DosageTranslationCombinedDTO | null {
        return new DosisTilTekstService().convertCombined(requestBody);
    }

    /**
     * Convert a legacy FMK dosage to short and long Danish text and calculate the average daily dose. The response includes a result for the full dosage and a result for each structured period. The short text can be `null`.
     *
     * Use this variant when you want a cacheable request.
     *
     * @summary Convert a legacy dosage into both text forms
     * @returns The complete conversion and the conversions for individual periods.
     * @param dosageJson URL-encoded JSON for the legacy dosage object itself, as it appears inside the POST body's `dosage` property.
     * @example dosageJson "{\"structures\":{\"unitOrUnits\":{\"unitSingular\":\"tablet\",\"unitPlural\":\"tabletter\"},\"structures\":[{\"iterationInterval\":1,\"startDate\":\"2025-01-01\",\"days\":[{\"dayNumber\":1,\"allDoses\":[{\"type\":\"MorningDoseWrapper\",\"doseQuantity\":1,\"isAccordingToNeed\":false}]}]}]}}"
     * @param options Text formatting mode. `STANDARD` uses standard formatting. `VKA` uses VKA formatting, and `VKA_WITH_MARKUP` adds markup.
     */
    @Tags('Text conversion – legacy')
    @Example(legacyCombinedExample)
    @Response<ValidationErrorDTO>(422, validationErrorDescription, legacyValidationExample, 'application/json')
    @Get('/convertCombined')
    @Produces("application/json")
    public getConvertCombined(@Query() dosageJson: string, @Query() options?: TextOption): DosageTranslationCombinedDTO | null {
        // GET requests are rerouted to POST For this path in order to make use of TSOA payload validation
        return null;
    }

    /**
     * Convert a legacy FMK dosage to detailed Danish text. For structured dosages, the text can include dates, dose timing and supplementary instructions. VKA formatting is available through `options`.
     *
     * @summary Convert a legacy dosage to detailed text
     * @returns The detailed dosage text.
     * @param requestBody Legacy dosage inside the `dosage` property.
     * @example requestBody {"dosage":{"structures":{"unitOrUnits":{"unitSingular":"tablet","unitPlural":"tabletter"},"structures":[{"iterationInterval":1,"startDate":"2025-01-01","days":[{"dayNumber":1,"allDoses":[{"type":"MorningDoseWrapper","doseQuantity":1,"isAccordingToNeed":false}]}]}]}},"options":"STANDARD"}
     */
    @Tags('Text conversion – legacy')
    @Example(legacyLongText)
    @Response<ValidationErrorDTO>(422, validationErrorDescription, legacyValidationExample, 'application/json')
    @Post('/convertLongText')
    @Produces("text/plain; charset=utf-8")
    public postConvertLongText(@Request() req: ExpressRequest, @Body() requestBody: DosageWrapperWithOptionsDTO): string {
        const result = new DosisTilTekstService().convertLongText(requestBody);

        req.res?.header("Content-Type", "text/plain; charset=utf-8")
        req.res?.send(result);
        return "";
    }

    /**
     * Convert a legacy FMK dosage to detailed Danish text. For structured dosages, the text can include dates, dose timing and supplementary instructions. VKA formatting is available through `options`.
     *
     * Use this variant when you want a cacheable request.
     *
     * @summary Convert a legacy dosage to detailed text
     * @returns The detailed dosage text.
     * @param dosageJson URL-encoded JSON for the legacy dosage object itself, as it appears inside the POST body's `dosage` property.
     * @example dosageJson "{\"structures\":{\"unitOrUnits\":{\"unitSingular\":\"tablet\",\"unitPlural\":\"tabletter\"},\"structures\":[{\"iterationInterval\":1,\"startDate\":\"2025-01-01\",\"days\":[{\"dayNumber\":1,\"allDoses\":[{\"type\":\"MorningDoseWrapper\",\"doseQuantity\":1,\"isAccordingToNeed\":false}]}]}]}}"
     * @param options Text formatting mode. `STANDARD` uses standard formatting. `VKA` uses VKA formatting, and `VKA_WITH_MARKUP` adds markup.
     */
    @Tags('Text conversion – legacy')
    @Example(legacyLongText)
    @Response<ValidationErrorDTO>(422, validationErrorDescription, legacyValidationExample, 'application/json')
    @Get('/convertLongText')
    @Produces("text/plain; charset=utf-8")
    public getConvertLongText(@Request() req: ExpressRequest, @Query() dosageJson: string, @Query() options?: TextOption): string {
        // GET requests are rerouted to POST For this path in order to make use of TSOA payload validation
        return "";
    }

    /**
     * Convert a legacy FMK dosage to compact Danish text for display in a limited space. The default limit is 70 characters. If no short text fits or the selected format has no short form, the response body is empty.
     *
     * @summary Convert a legacy dosage to compact text
     * @returns The compact dosage text, or an empty body if it is unavailable.
     * @param requestBody Legacy dosage inside the `dosage` property.
     * @example requestBody {"dosage":{"structures":{"unitOrUnits":{"unitSingular":"tablet","unitPlural":"tabletter"},"structures":[{"iterationInterval":1,"startDate":"2025-01-01","days":[{"dayNumber":1,"allDoses":[{"type":"MorningDoseWrapper","doseQuantity":1,"isAccordingToNeed":false}]}]}]}},"options":"STANDARD","maxLength":70}
     */
    @Tags('Text conversion – legacy')
    @Example(shortText)
    @Response<ValidationErrorDTO>(422, validationErrorDescription, legacyValidationExample, 'application/json')
    @Post('/convertShortText')
    @Produces("text/plain; charset=utf-8")
    public postConvertShortText(@Request() req: ExpressRequest, @Body() requestBody: DosageWrapperWithOptionsAndMaxLengthDTO): string {
        const result = new DosisTilTekstService().convertShortText(requestBody);

        req.res?.header("Content-Type", "text/plain; charset=utf-8")
        req.res?.send(result);
        return "";
    }

    /**
     * Convert a legacy FMK dosage to compact Danish text for display in a limited space. The default limit is 70 characters. If no short text fits or the selected format has no short form, the response body is empty.
     *
     * Use this variant when you want a cacheable request.
     *
     * @summary Convert a legacy dosage to compact text
     * @returns The compact dosage text, or an empty body if it is unavailable.
     * @param dosageJson URL-encoded JSON for the legacy dosage object itself, as it appears inside the POST body's `dosage` property.
     * @example dosageJson "{\"structures\":{\"unitOrUnits\":{\"unitSingular\":\"tablet\",\"unitPlural\":\"tabletter\"},\"structures\":[{\"iterationInterval\":1,\"startDate\":\"2025-01-01\",\"days\":[{\"dayNumber\":1,\"allDoses\":[{\"type\":\"MorningDoseWrapper\",\"doseQuantity\":1,\"isAccordingToNeed\":false}]}]}]}}"
     * @param options Text formatting mode. `STANDARD` uses standard formatting. `VKA` uses VKA formatting, and `VKA_WITH_MARKUP` adds markup.
     * @param maxLength Maximum length of the compact text in characters. Defaults to 70.
     * @example maxLength 70
     */
    @Tags('Text conversion – legacy')
    @Example(shortText)
    @Response<ValidationErrorDTO>(422, validationErrorDescription, legacyValidationExample, 'application/json')
    @Get('/convertShortText')
    @Produces("text/plain; charset=utf-8")
    public getConvertShortText(@Request() req: ExpressRequest, @Query() dosageJson: string, @Query() options?: TextOption, @Query() maxLength?: number): string {
        // GET requests are rerouted to POST For this path in order to make use of TSOA payload validation
        return "";
    }

    /**
     * Return the name of the converter selected for a legacy dosage and character limit. This helps diagnose how `/convertShortText` chooses a conversion. The response body is empty when no converter yields text within the limit.
     *
     * @summary Identify the legacy short-text converter
     * @returns The converter class name.
     * @param requestBody Legacy dosage inside the `dosage` property.
     * @example requestBody {"dosage":{"structures":{"unitOrUnits":{"unitSingular":"tablet","unitPlural":"tabletter"},"structures":[{"iterationInterval":1,"startDate":"2025-01-01","days":[{"dayNumber":1,"allDoses":[{"type":"MorningDoseWrapper","doseQuantity":1,"isAccordingToNeed":false}]}]}]}},"maxLength":70}
     */
    @Tags('Diagnostics – legacy')
    @Example("MorningNoonEveningNightConverterImpl")
    @Response<ValidationErrorDTO>(422, validationErrorDescription, legacyValidationExample, 'application/json')
    @Post('/getShortTextConverterClassName')
    @Produces("text/plain; charset=utf-8")
    public postGetShortTextConverterClassName(@Request() req: ExpressRequest, @Body() requestBody: DosageWrapperWithMaxLengthDTO): string {
        const result = new DosisTilTekstService().getShortTextConverterClassName(requestBody);

        req.res?.header("Content-Type", "text/plain; charset=utf-8")
        req.res?.send(result);
        return "";
    }

    /**
     * Return the name of the converter selected for a legacy dosage and character limit. This helps diagnose how `/convertShortText` chooses a conversion. The response body is empty when no converter yields text within the limit.
     *
     * Use this variant when you want a cacheable request.
     *
     * @summary Identify the legacy short-text converter
     * @returns The converter class name.
     * @param dosageJson URL-encoded JSON for the legacy dosage object itself, as it appears inside the POST body's `dosage` property.
     * @example dosageJson "{\"structures\":{\"unitOrUnits\":{\"unitSingular\":\"tablet\",\"unitPlural\":\"tabletter\"},\"structures\":[{\"iterationInterval\":1,\"startDate\":\"2025-01-01\",\"days\":[{\"dayNumber\":1,\"allDoses\":[{\"type\":\"MorningDoseWrapper\",\"doseQuantity\":1,\"isAccordingToNeed\":false}]}]}]}}"
     * @param maxLength Maximum length of the compact text in characters. Defaults to 70.
     * @example maxLength 70
     */
    @Tags('Diagnostics – legacy')
    @Example("MorningNoonEveningNightConverterImpl")
    @Response<ValidationErrorDTO>(422, validationErrorDescription, legacyValidationExample, 'application/json')
    @Get('/getShortTextConverterClassName')
    @Produces("text/plain; charset=utf-8")
    public getGetShortTextConverterClassName(@Request() req: ExpressRequest, @Query() dosageJson: string, @Query() options?: TextOption, @Query() maxLength?: number): string {
        // GET requests are rerouted to POST For this path in order to make use of TSOA payload validation
        return "";
    }

    /**
     * Return the name of the converter selected to produce the detailed text for a legacy dosage. Use this to diagnose converter selection.
     *
     * @summary Identify the legacy long-text converter
     * @returns The converter class name.
     * @param requestBody Legacy dosage inside the `dosage` property.
     * @example requestBody {"dosage":{"structures":{"unitOrUnits":{"unitSingular":"tablet","unitPlural":"tabletter"},"structures":[{"iterationInterval":1,"startDate":"2025-01-01","days":[{"dayNumber":1,"allDoses":[{"type":"MorningDoseWrapper","doseQuantity":1,"isAccordingToNeed":false}]}]}]}}}
     */
    @Tags('Diagnostics – legacy')
    @Example("DailyRepeatedConverterImpl")
    @Response<ValidationErrorDTO>(422, validationErrorDescription, legacyValidationExample, 'application/json')
    @Post('/getLongTextConverterClassName')
    @Produces("text/plain; charset=utf-8")
    public postGetLongTextConverterClassName(@Request() req: ExpressRequest, @Body() requestBody: DosageWrapperDTO): string {
        const result = new DosisTilTekstService().getLongTextConverterClassName(requestBody);

        req.res?.header("Content-Type", "text/plain; charset=utf-8")
        req.res?.send(result);
        return "";
    }

    /**
     * Return the name of the converter selected to produce the detailed text for a legacy dosage. Use this to diagnose converter selection.
     *
     * Use this variant when you want a cacheable request.
     *
     * @summary Identify the legacy long-text converter
     * @returns The converter class name.
     * @param dosageJson URL-encoded JSON for the legacy dosage object itself, as it appears inside the POST body's `dosage` property.
     * @example dosageJson "{\"structures\":{\"unitOrUnits\":{\"unitSingular\":\"tablet\",\"unitPlural\":\"tabletter\"},\"structures\":[{\"iterationInterval\":1,\"startDate\":\"2025-01-01\",\"days\":[{\"dayNumber\":1,\"allDoses\":[{\"type\":\"MorningDoseWrapper\",\"doseQuantity\":1,\"isAccordingToNeed\":false}]}]}]}}"
     */
    @Tags('Diagnostics – legacy')
    @Example("DailyRepeatedConverterImpl")
    @Response<ValidationErrorDTO>(422, validationErrorDescription, legacyValidationExample, 'application/json')
    @Get('/getLongTextConverterClassName')
    @Produces("text/plain; charset=utf-8")
    public getGetLongTextConverterClassName(@Request() req: ExpressRequest, @Query() dosageJson: string): string {
        // GET requests are rerouted to POST For this path in order to make use of TSOA payload validation
        return "";
    }

    /**
     * Classify a legacy dosage using the FMK 1.4.2 and earlier categories. The result is `Fixed`, `Temporary`, `OneTime`, `AccordingToNeed`, `Combined` or `Unspecified`.
     *
     * @summary Classify a dosage using FMK 1.4.2 rules
     * @returns The dosage type as a plain-text name.
     * @param requestBody Legacy dosage inside the `dosage` property.
     * @example requestBody {"dosage":{"structures":{"unitOrUnits":{"unitSingular":"tablet","unitPlural":"tabletter"},"structures":[{"iterationInterval":1,"startDate":"2025-01-01","days":[{"dayNumber":1,"allDoses":[{"type":"MorningDoseWrapper","doseQuantity":1,"isAccordingToNeed":false}]}]}]}}}
     */
    @Tags('Dosage analysis – legacy')
    @Example(DosageType.Fixed)
    @Response<ValidationErrorDTO>(422, validationErrorDescription, legacyValidationExample, 'application/json')
    @Post('/getDosageType')
    @Produces("text/plain; charset=utf-8")
    public postGetDosageType(@Request() req: ExpressRequest, @Body() requestBody: DosageWrapperDTO): DosageType {
        const result = new DosisTilTekstService().getDosageType(requestBody);

        req.res?.header("Content-Type", "text/plain; charset=utf-8")
        req.res?.send(result.toString());
        return result;
    }

    /**
     * Classify a legacy dosage using the FMK 1.4.2 and earlier categories. The result is `Fixed`, `Temporary`, `OneTime`, `AccordingToNeed`, `Combined` or `Unspecified`.
     *
     * Use this variant when you want a cacheable request.
     *
     * @summary Classify a dosage using FMK 1.4.2 rules
     * @returns The dosage type as a plain-text name.
     * @param dosageJson URL-encoded JSON for the legacy dosage object itself, as it appears inside the POST body's `dosage` property.
     * @example dosageJson "{\"structures\":{\"unitOrUnits\":{\"unitSingular\":\"tablet\",\"unitPlural\":\"tabletter\"},\"structures\":[{\"iterationInterval\":1,\"startDate\":\"2025-01-01\",\"days\":[{\"dayNumber\":1,\"allDoses\":[{\"type\":\"MorningDoseWrapper\",\"doseQuantity\":1,\"isAccordingToNeed\":false}]}]}]}}"
     */
    @Tags('Dosage analysis – legacy')
    @Example(DosageType.Fixed)
    @Response<ValidationErrorDTO>(422, validationErrorDescription, legacyValidationExample, 'application/json')
    @Get('/getDosageType')
    @Produces("text/plain; charset=utf-8")
    public getGetDosageType(@Request() req: ExpressRequest, @Query() dosageJson: string): DosageType {
        // GET requests are rerouted to POST For this path in order to make use of TSOA payload validation
        return null as any;
    }

    /**
     * Classify a legacy dosage using the categories introduced in FMK 1.4.4. The result is `Fixed`, `AccordingToNeed`, `Combined` or `Unspecified`.
     *
     * @summary Classify a legacy dosage using FMK 1.4.4 rules
     * @returns The dosage type as a plain-text name.
     * @param requestBody Legacy dosage inside the `dosage` property.
     * @example requestBody {"dosage":{"structures":{"unitOrUnits":{"unitSingular":"tablet","unitPlural":"tabletter"},"structures":[{"iterationInterval":1,"startDate":"2025-01-01","days":[{"dayNumber":1,"allDoses":[{"type":"MorningDoseWrapper","doseQuantity":1,"isAccordingToNeed":false}]}]}]}}}
     */
    @Tags('Dosage analysis – legacy')
    @Example(DosageType.Fixed)
    @Response<ValidationErrorDTO>(422, validationErrorDescription, legacyValidationExample, 'application/json')
    @Post('/getDosageType144')
    @Produces("text/plain; charset=utf-8")
    public postGetDosageType144(@Request() req: ExpressRequest, @Body() requestBody: DosageWrapperDTO): DosageType {
        const result = new DosisTilTekstService().getDosageType144(requestBody);

        req.res?.header("Content-Type", "text/plain; charset=utf-8")
        req.res?.send(result.toString());
        return result;
    }

    /**
     * Classify a legacy dosage using the categories introduced in FMK 1.4.4. The result is `Fixed`, `AccordingToNeed`, `Combined` or `Unspecified`.
     *
     * Use this variant when you want a cacheable request.
     *
     * @summary Classify a legacy dosage using FMK 1.4.4 rules
     * @returns The dosage type as a plain-text name.
     * @param dosageJson URL-encoded JSON for the legacy dosage object itself, as it appears inside the POST body's `dosage` property.
     * @example dosageJson "{\"structures\":{\"unitOrUnits\":{\"unitSingular\":\"tablet\",\"unitPlural\":\"tabletter\"},\"structures\":[{\"iterationInterval\":1,\"startDate\":\"2025-01-01\",\"days\":[{\"dayNumber\":1,\"allDoses\":[{\"type\":\"MorningDoseWrapper\",\"doseQuantity\":1,\"isAccordingToNeed\":false}]}]}]}}"
     */
    @Tags('Dosage analysis – legacy')
    @Example(DosageType.Fixed)
    @Response<ValidationErrorDTO>(422, validationErrorDescription, legacyValidationExample, 'application/json')
    @Get('/getDosageType144')
    @Produces("text/plain; charset=utf-8")
    public getGetDosageType144(@Request() req: ExpressRequest, @Query() dosageJson: string): DosageType {
        // GET requests are rerouted to POST For this path in order to make use of TSOA payload validation
        return null as any;
    }

    /**
     * Calculate the average quantity per day for a legacy structured dosage. The response provides `value` for a single quantity or `interval` for a minimum and maximum, with the dosage unit text. If an average cannot be calculated, such as for an as-needed or free-text dosage, the response is `{}`.
     *
     * @summary Calculate the average daily dose
     * @returns The average daily quantity or range with its units, or an empty object.
     * @param requestBody Legacy dosage inside the `dosage` property.
     * @example requestBody {"dosage":{"structures":{"unitOrUnits":{"unitSingular":"tablet","unitPlural":"tabletter"},"structures":[{"iterationInterval":1,"startDate":"2025-01-01","days":[{"dayNumber":1,"allDoses":[{"type":"MorningDoseWrapper","doseQuantity":1,"isAccordingToNeed":false}]}]}]}}}
     */
    @Tags('Dosage analysis – legacy')
    @Example(dailyDoseExample)
    @Response<ValidationErrorDTO>(422, validationErrorDescription, legacyValidationExample, 'application/json')
    @Post('/calculateDailyDosis')
    @Produces("application/json")
    public postCalculateDailyDosis(@Body() requestBody: DosageWrapperDTO): DailyDosisDTO {
        return new DosisTilTekstService().calculateDailyDosis(requestBody);
    }

    /**
     * Calculate the average quantity per day for a legacy structured dosage. The response provides `value` for a single quantity or `interval` for a minimum and maximum, with the dosage unit text. If an average cannot be calculated, such as for an as-needed or free-text dosage, the response is `{}`.
     *
     * Use this variant when you want a cacheable request.
     *
     * @summary Calculate the average daily dose
     * @returns The average daily quantity or range with its units, or an empty object.
     * @param dosageJson URL-encoded JSON for the legacy dosage object itself, as it appears inside the POST body's `dosage` property.
     * @example dosageJson "{\"structures\":{\"unitOrUnits\":{\"unitSingular\":\"tablet\",\"unitPlural\":\"tabletter\"},\"structures\":[{\"iterationInterval\":1,\"startDate\":\"2025-01-01\",\"days\":[{\"dayNumber\":1,\"allDoses\":[{\"type\":\"MorningDoseWrapper\",\"doseQuantity\":1,\"isAccordingToNeed\":false}]}]}]}}"
     */
    @Tags('Dosage analysis – legacy')
    @Example(dailyDoseExample)
    @Response<ValidationErrorDTO>(422, validationErrorDescription, legacyValidationExample, 'application/json')
    @Get('/calculateDailyDosis')
    @Produces("application/json")
    public getCalculateDailyDosis(@Query() dosageJson: string): DailyDosisDTO {
        // GET requests are rerouted to POST For this path in order to make use of TSOA payload validation
        return null as any;
    }
}

