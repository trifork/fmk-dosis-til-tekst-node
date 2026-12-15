import { type Dosage } from "fmk-dosis-til-tekst-ts";

export interface DosageWrapperDTO {
  /** Legacy FMK dosage. Supply a structured dosage, a free-text dosage or an administration according to a local schedule. */
  dosage: Dosage;
}
