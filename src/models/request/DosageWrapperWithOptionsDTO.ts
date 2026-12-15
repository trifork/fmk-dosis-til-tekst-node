import { type DosageWrapperDTO } from "./DosageWrapperDTO.js";
import { TextOption } from "./TextOption.js";

export interface DosageWrapperWithOptionsDTO extends DosageWrapperDTO {
   /** Text formatting mode. Defaults to `STANDARD`. Use `VKA` for VKA formatting or `VKA_WITH_MARKUP` to include markup. */
   options?: TextOption
}
