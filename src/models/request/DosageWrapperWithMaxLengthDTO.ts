import { type DosageWrapperDTO } from "./DosageWrapperDTO.js";

export interface DosageWrapperWithMaxLengthDTO extends DosageWrapperDTO {
    /** Maximum length of the compact text in characters. Defaults to 70. */
    maxLength?: number;
}
