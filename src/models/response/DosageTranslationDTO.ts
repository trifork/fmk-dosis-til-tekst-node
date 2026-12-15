import type { DailyDosisDTO } from './DailyDosisDTO.js';

export class DosageTranslationDTO {
    /** Compact text, or `null` when no short form is available. */
    shortText: string | null;
    /** Detailed text for the dosage. */
    longText: string;
    /** Average dosage per day. */
    dailyDosis: DailyDosisDTO;

    constructor(shortText: string | null, longText: string, dailyDosis: DailyDosisDTO) {
        this.shortText = shortText;
        this.longText = longText;
        this.dailyDosis = dailyDosis;
    }

    public getShortText(): string | null {
        return this.shortText;
    }

    public getLongText(): string {
        return this.longText;
    }

    public getDailyDosis(): DailyDosisDTO {
        return this.dailyDosis;
    }
}
