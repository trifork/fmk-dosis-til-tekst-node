import { type DateFormattedString } from "./DateFormattedString.js";

export interface GetDosageProposalResultDTO {
    /** Proposal type, such as `M+M+A+N` for morning, noon, evening and night, `1 daglig` for daily dosing or `PN` for as-needed dosing. */
    type: string;
    /** Repeat interval in days, supplied as proposal text. `"1"` means every day. */
    iteration: string;
    /** Encoded dose quantities from the proposal. For a `PN` proposal, `"1"` supplies one unit. */
    mapping: string;
    /** Singular dosage unit text, such as `tablet`. */
    unitTextSingular: string;
    /** Plural dosage unit text, such as `tabletter`. */
    unitTextPlural: string;
    /** Additional instructions to include in the dosage. */
    supplementaryText?: string;
    /** Start dates in `YYYY-MM-DD` format, one per period in order. */
    beginDates: DateFormattedString[];
    /**
     * End dates in `YYYY-MM-DD` format, in the same order as `beginDates`. Use `null` for an open-ended period.
     * @format date
     */
    endDates?: (DateFormattedString | null)[];
    /** Target FMK XML version. Use `FMK144`, `FMK144E2`, `FMK144E4`, `FMK146`, `FMK146E2` or `FMK160`. */
    fmkversion: string;
    /**
     * Proposal format version. Use `1`.
     * @isInt 
     */
    dosageProposalVersion: number;
    /**
     * Maximum number of characters in the short text. Defaults to 70.
     * @isInt 
     */
    shortTextMaxLength?: number;
}


