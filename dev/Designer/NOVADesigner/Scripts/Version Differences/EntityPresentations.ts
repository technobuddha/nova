namespace VersionDifferences
{
	/**
	Version Differences uses EntityPresentations to guide the PropertySheet widget.
	Entity names map to the value of EntityDifferenceResult.EntityName.
	They are all in the PropertySheet theme.
	*/
	let speechAppOnly = [Applications.EmailApplication.$type, Applications.SmsApplication.$type];
	let textAppsOnly = [Applications.SpeechApplication.$type];

	let ep = new Factories.EntityPresentation('Alternation');
	ep.addProperty('Name', Factories.TypeName_String);
	ep.addProperty('VariableName', Factories.TypeName_String, null, 'Variable Name');
	ep.addProperty('Mappings', Factories.TypeName_String, Factories.TypeAbstraction.StringDictionary);
	addStringOutputFormatting();
	Factories.EntityPresentationFactory.define(Declarations.ThemeName.PropertySheet, ep);

	ep = new Factories.EntityPresentation('Constant');
	ep.addProperty('Name', Factories.TypeName_String);
	ep.addProperty('Value', Factories.TypeName_String);
	addStringOutputFormatting();
	Factories.EntityPresentationFactory.define(Declarations.ThemeName.PropertySheet, ep);

	ep = new Factories.EntityPresentation('Parameter', 'Dynamic Variable');
	ep.addProperty('Name', Factories.TypeName_String);
	ep.addProperty('RetrieveFrom', 'RetrieveFrom', Factories.TypeAbstraction.Enum, 'Retrieve From');
	ep.addProperty('InternalValue', 'InternalValue', null, 'Internal Value');
	ep.addProperty('DataType', 'DefinitionDataType', Factories.TypeAbstraction.Enum, 'Data Type');
	ep.addProperty('SpokenAs', 'SpokenAs', Factories.TypeAbstraction.Enum, 'Spoken As', speechAppOnly);
	ep.addProperty('SpokenAsCustomPath', Factories.TypeName_String, null, 'Path to file', speechAppOnly);
	ep.addProperty('Size', Factories.TypeName_Number, null, null, [Applications.SpeechApplication.$type, Applications.EmailApplication.$type]);
	addStringOutputFormatting();

	Factories.EntityPresentationFactory.define(Declarations.ThemeName.PropertySheet, ep);

	ep = new Factories.EntityPresentation('Schedule');
	ep.addProperty('Name', Factories.TypeName_String);
	ep.addProperty('GMTTimeShift', Factories.TypeName_String, null, 'GMT Time Shift');
//	ep.addProperty('Ranges', 'ScheduleRange', Factories.TypeAbstraction.List);
	Factories.EntityPresentationFactory.define(Declarations.ThemeName.PropertySheet, ep);

	ep = new Factories.EntityPresentation('Synthesized', null, speechAppOnly);
	ep.addProperty('Name', Factories.TypeName_String);
	ep.addProperty('SynthesisType', 'SynthesisType', Factories.TypeAbstraction.Enum, 'Synthesis Type');
	ep.addProperty('Duration', Factories.TypeName_Number);
	ep.addProperty('Frequency', Factories.TypeName_Number);
	ep.addProperty('Tones', Factories.TypeName_Number);
	Factories.EntityPresentationFactory.define(Declarations.ThemeName.PropertySheet, ep);

	ep = new Factories.EntityPresentation('Variable');
	ep.addProperty('Name', Factories.TypeName_String);
	ep.addProperty('RetrieveFrom', 'RetrieveFrom', Factories.TypeAbstraction.Enum, 'Retrieve From');
	ep.addProperty('InternalValue', 'InternalValue', null, 'Internal Value');
	ep.addProperty('ValueOptions', Factories.TypeName_String, Factories.TypeAbstraction.List, 'Value Options');
/* 
	ep.addProperty('Language');
*/
	addStringOutputFormatting();
	Factories.EntityPresentationFactory.define(Declarations.ThemeName.PropertySheet, ep);

	ep = new Factories.EntityPresentation('PromptBuilder', 'Prompt Builder', [Applications.EmailApplication.$type]);
	ep.addProperty('Name', Factories.TypeName_String);
	Factories.EntityPresentationFactory.define(Declarations.ThemeName.PropertySheet, ep);

	ep = new Factories.EntityPresentation('DefinitionList', 'Definition List');
	ep.addProperty('Name', Factories.TypeName_String);
	ep.addProperty('Definitions', Factories.TypeName_String, Factories.TypeAbstraction.List);
	ep.addProperty('Coordinator', 'Coordinator', Factories.TypeAbstraction.Enum, 'Coordinator');
	Factories.EntityPresentationFactory.define(Declarations.ThemeName.PropertySheet, ep);

	function addStringOutputFormatting()
	{
		ep.addProperty('Formatting', 'Formatting', Factories.TypeAbstraction.Enum, 'Formatting', textAppsOnly);
		ep.addProperty('Presentation', 'Presentation', Factories.TypeAbstraction.Enum, 'Presentation', textAppsOnly);
	}
}