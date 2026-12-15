import type { Interval, UnitOrUnits } from 'fmk-dosis-til-tekst-ts';

/** Average dosage per day. All properties are omitted when an average cannot be calculated. */
export interface DailyDosisDTO {
    /** A single average quantity per day. */
    value?: number;
    /** Minimum and maximum average quantities per day when the dosage specifies a range. */
    interval?: Interval<number>;
    /** Unit for the quantity or range. */
    unitOrUnits?: UnitOrUnits;
}
