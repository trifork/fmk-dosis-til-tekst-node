
export interface DosageRenditionCombinedDTO {
    /** Rendering for the entire dosage. */
    CombinedTranslation: CombinedTranslation;
    /** Rendering for each dosage period, in input order. */
    PeriodTranslations: CombinedTranslation[];
}

export interface CombinedTranslation {
    /** Compact rendering. Omitted if the renderer exceeds the character limit. */
    ShortText?: string;
    /** Detailed rendering. */
    LongText: string;
}
