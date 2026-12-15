export interface ValidationErrorDTO {
    /** A human-readable explanation of the request error. */
    message: string;

    /** Validation failures keyed by the path to the field. The rejected value is included when available. */
    details: {
        [field: string]: { message: string; value?: unknown };
    };
}
