export const shortText = '1 tablet morgen';
export const legacyLongText = 'Dosering fra d. 1. jan. 2025:\n1 tablet hver morgen';

export const dailyDoseExample = {
    value: 1,
    unitOrUnits: { unitSingular: 'tablet', unitPlural: 'tabletter' }
};

const legacyTranslation = {
    shortText: shortText,
    longText: legacyLongText,
    dailyDosis: dailyDoseExample
};

export const legacyCombinedExample = {
    combinedTranslation: legacyTranslation,
    periodTranslations: [legacyTranslation]
};

const rendition = {
    LongText: 'Dosering:\n1 tablet morgen',
    ShortText: shortText
};

export const renderCombinedExample = {
    CombinedTranslation: rendition,
    PeriodTranslations: [rendition]
};

const proposalXml = `<m16:Dosage xsi:schemaLocation="http://www.dkma.dk/medicinecard/xml.schema/2015/06/01 ../../../2015/06/01/DosageForRequest.xsd" xmlns:m16="http://www.dkma.dk/medicinecard/xml.schema/2015/06/01" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><m16:UnitTexts source="Doseringsforslag"><m16:Singular>tablet</m16:Singular><m16:Plural>tabletter</m16:Plural></m16:UnitTexts><m16:StructuresAccordingToNeed><m16:Structure><m16:IterationInterval>1</m16:IterationInterval><m16:StartDate>2025-01-01</m16:StartDate><m16:EndDate>2025-01-10</m16:EndDate><m16:SupplementaryText>tages med vand</m16:SupplementaryText><m16:Day><m16:Number>1</m16:Number><m16:Dose><m16:Quantity>1</m16:Quantity></m16:Dose></m16:Day></m16:Structure></m16:StructuresAccordingToNeed></m16:Dosage>`;
const proposalShortText = '1 tablet efter behov, højst 1 gang dagligt.\nBemærk: tages med vand';
const proposalLongText = 'Dosering fra d. 1. jan. 2025 til d. 10. jan. 2025:\n1 tablet efter behov, højst 1 gang dagligt\nBemærk: tages med vand';

export const postProposalExample = {
    _xml: proposalXml,
    _shortDosageTranslation: proposalShortText,
    _longDosageTranslation: proposalLongText
};

export const getProposalExample = {
    xml: proposalXml,
    shortDosageTranslation: proposalShortText,
    longDosageTranslation: proposalLongText
};
