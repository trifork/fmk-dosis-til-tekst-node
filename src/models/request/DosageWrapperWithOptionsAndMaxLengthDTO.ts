import { type DosageWrapperWithOptionsDTO } from "./DosageWrapperWithOptionsDTO.js";

export interface DosageWrapperWithOptionsAndMaxLengthDTO extends DosageWrapperWithOptionsDTO {
    /** Maximum length of the compact text in characters. Defaults to 70. */
    maxLength?: number;
}
