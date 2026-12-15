export class RenderDosageOptions {
    /**
     * Request compact single-line text for `/renderDosage`. The combined endpoint always attempts both forms.
     * @example true
     */
    oneLine?: boolean;
    /**
     * Render HTML. Defaults to plain text.
     * @example false
     */
    html?: boolean;
    /**
     * Maximum length in characters, including HTML markup when enabled.
     * For the combined endpoint this applies to the short text and defaults to 70.
     */
    maxLength?: number;
}

export class RenderDosageGETOptions extends RenderDosageOptions {
    dosageJson?: string;
}
