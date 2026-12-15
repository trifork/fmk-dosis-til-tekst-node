

export default interface DosageProposalDTO {
    /** XML snippet for the requested FMK version. */
    xml: string;
    /** Short Danish dosage text. May be null or omitted if unavailable within the character limit. */
    shortDosageTranslation?: string | null;
    /** Detailed Danish dosage text. */
    longDosageTranslation: string;
}
