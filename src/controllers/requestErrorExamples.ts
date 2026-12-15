export const validationErrorDescription = 'A request field failed validation. The details object identifies each field and its validation error.';

export const legacyValidationExample = {
    message: 'Validation Failed',
    details: { 'requestBody.dosage.structures': { message: 'invalid object', value: true } }
};

export const renderValidationExample = {
    message: 'Validation Failed',
    details: { 'options.oneLine': { message: 'invalid boolean value', value: 'maybe' } }
};

export const proposalPostValidationExample = {
    message: 'Validation Failed',
    details: { 'requestBody.dosageProposalVersion': { message: 'invalid integer number', value: 'invalid' } }
};

export const proposalGetValidationExample = {
    message: 'Validation Failed',
    details: { dosageProposalVersion: { message: 'dosageProposalVersion', value: 'invalid' } }
};
