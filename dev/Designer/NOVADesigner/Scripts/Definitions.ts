namespace Definitions
{

	export const questionPrefix	= 'Question ';

	//#region definitions
	export const allDefinitions	=
	<StringDictionary<string>>
	{
		Alternation:			'Alternation',
		Constant:				'Constant',
		DefinitionList:			'Definition List',
		Parameter:				'Dynamic Variable',
		PromptBuilder:			'Prompt Builder',
		Schedule:				'Schedule',
		Synthesized:			'Synthesized',
		Variable:				'Variable',
	};

	export const speechDefinitions = allDefinitions;

	export const smsDefinitions =
	<StringDictionary<string>>
	{
		Alternation:			'Alternation',
		Constant:				'Constant',
		DefinitionList:			'Definition List',
		Parameter:				'Dynamic Variable',
		PromptBuilder:			'Prompt Builder',
		Schedule:				'Schedule',
		Variable:				'Variable',
	};
	export const emailDefinitions =
	<StringDictionary<string>>
	{
		Alternation:			'Alternation',
		Constant:				'Constant',
		DefinitionList:			'Definition List',
		Parameter:				'Dynamic Variable',
		Schedule:				'Schedule',
		Variable:				'Variable',
	};

	export function getDefinitionTypes(app: Applications.Application): StringDictionary<string>
	{
		if (app === null)
			return allDefinitions;
		if (app instanceof Applications.SpeechApplication)
			return speechDefinitions;
		if (app instanceof Applications.SmsApplication)
			return smsDefinitions;
		if (app instanceof Applications.EmailApplication)
			return emailDefinitions;
		throw new Error('Not supported');
	}

	//#endregion _definitions

	//#region Coordinator
	export type Coordinator		= 'None'
								| 'And'
								| 'Or'
								| 'Count'
								;

	export const coordinatorLegend:	StringDictionary<string> =
	{
		'None':					'A, B, C, D',
		'And':					'A, B, C and D',
		'Or':					'A, B, C or D',
		'Count':				'Count of Items'
	};
	//#endregion
	//#region RetreiveFrom
	export type RetrieveFrom	= 'User'
								| 'System'
								| 'Question'
								| 'Internal'
								;

	export const retrieveFromLegend	=
	<StringDictionary<string>>
	{
		User:					'User',
		System:					'System',
		Question:				'Question',
		Internal:				'Internal'
	};
	export const retrieveFromEdit	=
	<StringDictionary<string>>
	{
		User:					'User',
		Internal:				'Internal'
	};
	//#endregion
	//#region SpokenAs
	export type SpokenAs		= 'FirstName'
								| 'LastName'
								| 'FullName'
								| 'Phone'
								| 'Address'
								| 'Text'
								| 'CommercialEntity'
								| 'DrugName'
								| 'NdcDrugNameOnly'
								| 'NdcDrugName'
								| 'Date'
								| 'Time'
								| 'Year'
								| 'Month'
								| 'DateMDY'
								| 'Digits'
								| 'AlphaDigits'
								| 'DTMF'
								| 'Number'
								| 'Custom'
								| 'List'
								;

	export const spokenAsChoices		=
	<StringDictionary<string>>
	{
		FirstName:				'First Name',
		LastName:				'Last Name',
		FullName:				'Full Name',
		Phone:					'Phone Number',
		Address:				'Address',
		Text:					'Text',
		CommercialEntity:		'Commercial Entity',
		DrugName:				'Drug Name',
		NdcDrugNameOnly:		'NDC Drug Name Only',
		NdcDrugName:			'NDC Drug Name',
		Date:					'Date',
		Time:					'Time',
		Year:					'Year',
		Month:					'Month',
		DateMDY:				'Date (MDY)',
		Digits:					'Digits',
		AlphaDigits:			'Alpha & Digits',
		DTMF:					'DTMF',
		Number:					'Number',
		Custom:					'Custom',
		List:					'List',
	};

	export const spokenAsXlate: StringDictionary<SpokenAs> =
	{
		null:					null,
		'UNKNOWN':				null,
		'FirstName':			'FirstName',
		'LastName':				'LastName',
		'FullName':				'FullName',
		'Phone':				'Phone',
		'Address':				'Address',
		'Text':					'Text',
		'CommercialEntity':		'CommercialEntity',
		'DrugName':				'DrugName',
		'NdcDrugNameOnly':		'NdcDrugNameOnly',
		'NdcDrugName':			'NdcDrugName',
		'Date':					'Date',
		'Time':					'Time',
		'Year':					'Year',
		'Month':				'Month',
		'DateMDY':				'DateMDY',
		'Digits':				'Digits',
		'AlphaDigits':			'AlphaDigits',
		'DTMF':					'DTMF',
		'Number':				'Number',
		'Custom':				'Custom',
		'List':					'List',

		//Obsolete
		'Name':					'FullName',
		'PhoneNumber':			'Phone',
		'City':					'Address',
		'State':				'Address',
		'ZipCode':				'Address',
		'Country':				'Address',
		'LettersAndNumber':		'AlphaDigits',
		'Drug':					'DrugName',
		'NDC':					'NdcDrugName',
	};
	export const spokenAsDataType: StringDictionary<DataType[]> =
	{
		FirstName:			[ 'String',							'DefinitionList' ],
		LastName:			[ 'String',							'DefinitionList' ],
		FullName:			[ 'String',							'DefinitionList' ],
		Phone:				[ 'String',							'DefinitionList' ],
		Address:			[ 'String',							'DefinitionList' ],
		Text:				[ 'String',							'DefinitionList' ],
		CommercialEntity:	[ 'String',							'DefinitionList' ],
		DrugName:			[ 'String',							'DefinitionList' ],
		NdcDrugNameOnly:	[ 'String',							'DefinitionList' ],
		NdcDrugName:		[ 'String',							'DefinitionList' ],
		Date:				[ 'Date',							'DefinitionList' ],
		Time:				[ 'Date',							'DefinitionList' ],
		Year:				[ 'Date',	'Number',				'DefinitionList' ],
		Month:				[ 'Date',	'Number',	'String',	'DefinitionList' ],
		DateMDY:			[ 'Date',							'DefinitionList' ],
		Digits:				[ 'Number',							'DefinitionList' ],
		AlphaDigits:		[ 'String',							'DefinitionList' ],
		DTMF:				[ 'String',							'DefinitionList' ],
		Number:				[ 'Number',							'DefinitionList' ],
		Custom:				[ 'String',							'DefinitionList' ],
		List:				[									'DefinitionList' ],
	};
	//#endregion
	//#region SynthesisType
	export type SynthesisType	= 'Tone'
								| 'Silence'
								| 'DTMF'
								;

	export const synthesisType	=
	<StringDictionary<string>>
	{
		Tone:					'Tone',
		Silence:				'Silence',
		DTMF:					'DTMF',
	};
	//#endregion
	//#region Formatting
	export type Formatting		= 'ShortDate'
								| 'AbbreviatedDate'
								| 'LongDate'
								| 'AbbreviatedDayOfWeek'
								| 'FullDayOfWeek'
								| 'Year'
								| 'ShortMonth'
								| 'AbbreviatedMonth'
								| 'FullMonth'
								| 'DayOfMonth'
								| 'TimeOfDay12h'
								| 'TimeOfDay24h'
								| 'Number'
								| 'Scientific'
								| 'Currency'	// includes currency symbol
								| 'Percent'	// 1.0 = 100%
								| 'PhoneStyle1'
								| 'PhoneStyle2';

	export const formattingLegend	=
	<StringDictionary<string>>
	{
		'ShortDate':				 'Short Date',
		'AbbreviatedDate':			 'Abbreviated Date',
		'LongDate':					 'Long Date',
		'AbbreviatedDayOfWeek':		 'Abbreviated day of week',
		'FullDayOfWeek':			 'Full day of week',
		'Year':						 'Year',
		'ShortMonth':				 'Month as digits',
		'AbbreviatedMonth':			 'Abbreviated month name',
		'FullMonth':				 'Full month name',
		'DayOfMonth':				 'Day of month',
		'TimeOfDay12h':				 'Time of day',
		'TimeOfDay24h':				 'Time of day 24 hour',
		'Number':					 'Number',
		'Scientific':				 'Scientific',
		'Currency':					 'Currency',
		'Percent':					 'Percent',
		'PhoneStyle1':				 'Phone Number ###-###-####',
		'PhoneStyle2':				 'Phone Number (###) ###-####'
	};
	//#endregion
	//#region Presentation
	export type Presentation	= 'UpperCase'
									| 'LowerCase'
									| 'CapitalCase'
									| 'TitleCase';

	export const presentationLegend	=
	<StringDictionary<string>>
	{
		'UpperCase':				'Upper Case',
		'LowerCase':				'Lower Case',
		'CapitalCase':				'Capitalize First Letter',
		'TitleCase':				'Captialize First Letter of Each Word'
	};
	//#endregion
	//#region Schedule
	//#region gmtTimeShift
	export const gmtTimeShift	=
	<StringDictionary<string>>
	{
		'-12:00:00':	'GMT -12 hours',
		'-11:00:00':	'GMT -11 hours',
		'-10:00:00':	'GMT -10 hours',
		'-09:30:00':	'GMT -09 hours 30 minutes',
		'-09:00:00':	'GMT -09 hours',
		'-08:00:00':	'GMT -08 hours',
		'-07:00:00':	'GMT -07 hours',
		'-06:00:00':	'GMT -06 hours',
		'-05:00:00':	'GMT -05 hours',
		'-04:30:00':	'GMT -04 hours 30 minutes',
		'-04:00:00':	'GMT -04 hours',
		'-03:30:00':	'GMT -03 hours 30 minutes',
		'-03:00:00':	'GMT -03 hours',
		'-02:30:00':	'GMT -02 hours 30 minutes',
		'-02:00:00':	'GMT -02 hours',
		'-01:00:00':	'GMT -01 hours',
		'00:00:00':		'GMT',
		'01:00:00':		'GMT +01 hours',
		'02:00:00':		'GMT +02 hours',
		'03:00:00':		'GMT +03 hours',
		'03:30:00':		'GMT +03 hours 30 minutes',
		'04:00:00':		'GMT +04 hours',
		'04:30:00':		'GMT +04 hours 30 minutes',
		'05:00:00':		'GMT +05 hours',
		'05:30:00':		'GMT +05 hours 30 minutes',
		'05:45:00':		'GMT +05 hours 45 minutes',
		'06:00:00':		'GMT +06 hours',
		'06:30:00':		'GMT +06 hours 30 minutes',
		'07:00:00':		'GMT +07 hours',
		'08:00:00':		'GMT +08 hours',
		'09:00:00':		'GMT +09 hours',
		'09:30:00':		'GMT +09 hours 30 minutes',
		'10:00:00':		'GMT +10 hours',
		'10:30:00':		'GMT +10 hours 30 minutes',
		'11:00:00':		'GMT +11 hours',
		'11:30:00':		'GMT +11 hours 30 minutes',
		'12:00:00':		'GMT +12 hours',
		'12:45:00':		'GMT +12 hours 45 minutes',
		'13:00:00':		'GMT +13 hours',
		'13:45:00':		'GMT +13 hours 45 minutes',
		'14:00:00':		'GMT +14 hours'
	};
	//#endregion
	//#region DayOfWeek
	export enum DayOfWeek
	{
		Sunday		= 0,
		Monday		= 1,
		Tuesday		= 2,
		Wednesday	= 3,
		Thursday	= 4,
		Friday		= 5,
		Saturday	= 6,
	}
	//#endregion
	//#region ScheduleRange
	export class ScheduleRange
	{
		constructor(object?: any)
		{
			this.DaysOfTheWeek			= object ? object.DaysOfTheWeek		:
										{
											[DayOfWeek.Sunday]:		false,
											[DayOfWeek.Monday]:		false,
											[DayOfWeek.Tuesday]:	false,
											[DayOfWeek.Wednesday]:	false,
											[DayOfWeek.Thursday]:	false,
											[DayOfWeek.Friday]:		false,
											[DayOfWeek.Saturday]:	false,
										};
			this.StartTime				= object ? object.StartTime			: null;
			this.EndTime				= object ? object.EndTime			: null;
		}

		public		DaysOfTheWeek:		{ [key: number]: boolean };
		public		StartTime:			string;
		public		EndTime:			string;
	}
	//#endregion
	//#endregion
	//#region DataTypes
	export type DataType			=	'UNKNOWN'
									|	'Empty'
									|	'String'
									|	'Number'
									|	'Date'
									|	'Boolean'
									|	'Prompt'
									|	'DefinitionList'
									;

	export const dataTypeLegend:			StringDictionary<string> =
	{
		'Empty':						'Empty',
		'String':						'String',
		'Number':						'Number',
		'Date':							'Date',
		'Boolean':						'Boolean',
		'Prompt':						'Prompt',
		'DefinitionList':				'List',
	};

	export const usableDataTypes:	StringDictionary<string> =
	{
		'String':						'String',
		'Number':						'Number',
		'Date':							'Date',
		'Boolean':						'Boolean',
	};

	const dataTypeXlate:			StringDictionary<DataType> =
	{
		null:							null,
		'UNKNOWN':						null,
		'Empty':						'Empty',
		'String':						'String',
		'Number':						'Number',
		'Date':							'Date',
		'Prompt':						'Prompt',
		'DefinitionList':				'DefinitionList',

		//Obsolete
		'Schedule':						'Boolean',
		'PromptBuilder':				'Prompt',
		'Synthesized':					'Prompt',
	}
	//#endregion
	//#region IFinal
	export interface IFinal
	{
		Formatting?:		Formatting;
		Presentation?:		Presentation;
	}
	//#endregion
	//#region ISpeakable
	export interface ISpeakable
	{
		SpokenAs?:				SpokenAs;
		SpokenAsCustomPath:		string;
		SuppressCheck:			boolean;
	}
	//#endregion

	//#region Definition
	export abstract class Definition
	{
		constructor(object?: any)
		{
			this.ID						= _.defaultTo(object && object.ID,				Guid.newGuid());
			this.Name					= _.defaultTo(object && object.Name,			String.empty);
			this.ReadOnly				= _.defaultTo(object && object.ReadOnly,		false);
			this.DataType				= dataTypeXlate[_.defaultTo(object && object.DataType,		'UNKNOWN' as DataType)];
		}

		public		$type:				string;
		public		ID:					string;
		public		Name:				string;
		public		ReadOnly:			boolean;
		public		DataType:			DataType;
		public		get Length()		{ return 0; }

		public		operators:			{};

		//#region serialize
		public		serialize():		Definition
		{
			 return $.extend({ $type: this.$type}, this) as Definition;
		}
		//#endregion
		//#region legend
		public		legend():																		string
		{
			return null;
		}
		//#endregion
		//#region summary
		public		summary():																		string
		{
			return null;
		}
		//#endregion
		//#region validate
		public		validate(application: Applications.Application, under: boolean = false):		string
		{
			return null;
		}
		//#endregion
		//#region canEdit
		public		canEdit():																		boolean
		{
			return !this.ReadOnly;
		}
		//#endregion
		//#region canDelete
		public		canDelete():																	boolean
		{
			return !this.ReadOnly;
		}
		//#endregion
		//#region canCopy
		public		canCopy():																		boolean
		{
			return !this.ReadOnly;
		}
		//#endregion
		//#region icon(): string
		public		icon():																			string
		{
			return 'eliza-icons-definitions';
		}
		//#endregion
		//#region spokenAs: SpokenAs
		public		spokenAs():																		SpokenAs
		{
			return null;
		}
		//#endregion
		//#region canApplyFunctions(): boolean
		public		canApplyFunctions():															boolean
		{
			return true;
		}
		//#endregion
	}
	//#endregion
	//#region RetrievableDefinition
	export abstract class RetrievableDefinition extends Definition implements IFinal
	{
		constructor(object?: any)
		{
			super(object);

			this.RetrieveFrom			= _.defaultTo(object && object.RetrieveFrom,	<RetrieveFrom>'User');
			this.InternalValue			= _.defaultTo(object && object.InternalValue,	'');
			this.Formatting				= _.defaultTo(object && object.Formatting,		null);
			this.Presentation			= _.defaultTo(object && object.Presentation,	null);
		}

		public		RetrieveFrom:		RetrieveFrom;

		public		InternalValue:		string;

		public		Formatting:			Formatting;

		public		Presentation:		Presentation;

		//#region override(Definition) serialize
		public		serialize(): RetrievableDefinition
		{
			return super.serialize() as RetrievableDefinition;
		}
		//#endregion
		//#region override(Definition) canEdit
		public		canEdit():																		boolean
		{
			return !this.ReadOnly && this.RetrieveFrom !== 'System' && this.RetrieveFrom !== 'Question';
		}
		//#endregion
		//#region override(Definition) canDelete
		public		canDelete():																	boolean
		{
			return !this.ReadOnly && this.RetrieveFrom !== 'System' && this.RetrieveFrom !== 'Question';
		}
		//#endregion
		//#region override(Definition) canCopy
		public		canCopy():																		boolean
		{
			return !this.ReadOnly && this.RetrieveFrom !== 'System' && this.RetrieveFrom !== 'Question';
		}
		//#endregion
		//#region icon(): string
		public		icon():																			string
		{
			switch(this.RetrieveFrom)
			{
				case 'Internal':		return 'eliza-icon-internal';
				case 'System':			return 'eliza-icon-system';
				case 'User':			return 'eliza-icon-user';
				case 'Question':		return 'eliza-icon-question';
			}
		}
		//#endregion
	}
	//#endregion
	//#region Alternation
	export class Alternation extends Definition implements IFinal, ISpeakable
	{
		constructor(object?: any)
		{
			super(object);

			this.$type					= Alternation.$type;
			this.VariableName			= _.defaultTo(object && object.VariableName,		null);
			this.Mappings				= _.defaultTo(object && object.Mappings,			{} as StringDictionary<string>);
			this.DataType				= 'String';
			this.Formatting				= _.defaultTo(object && object.Formatting,			null);
			this.Presentation			= _.defaultTo(object && object.Presentation,		null);
			this.SpokenAs				= _.defaultTo(object && object.SpokenAs,			null);
			this.SpokenAsCustomPath		= _.defaultTo(object && object.SpokenAsCustomPath,	null);
			this.SuppressCheck			= _.defaultTo(object && object.SuppressCheck,		false);
		}

		public		VariableName:		string;
		public		Mappings:			StringDictionary<string>;
		public		get Length()		{ return Math.max.apply(Math, _.mapValues(this.Mappings, (m) => m === null ? 0 : m.length) ) };
		public		Formatting:			Formatting;
		public		Presentation:		Presentation;
		public		SpokenAs:			SpokenAs;
		public		SpokenAsCustomPath:	string;
		public		SuppressCheck:		boolean;

		//#region override(Definition) serialize
		public		serialize():		Alternation
		{
			return super.serialize() as Alternation;
		}
		//#endregion
		//#region override(Definition) legend
		public		legend():																		string
		{
			return 'Alternation';
		}
		//#endregion
		//#region override(Definition) summary
		public		summary():																		string
		{
			let mappings	= this.VariableName + ' ➜ ';
			let first		= true;

			_.each
			(	this.Mappings,
				function(text, value)
				{
					if(!first) mappings += ' ❙ ';
					mappings += value + '=' + text;
					first = false;
				}
			);

			return mappings;
		}
		//#endregion
		//#region override(Definition) validate
		public		validate(application: Applications.Application, under: boolean = false):	string
		{
			if(_.isNil(this.VariableName))
				return 'Variable Name is required.';
			else
			{
				let variable	= application.Definitions[this.VariableName.toLowerCase()];

				if(!variable)
					return 'Variable "' + this.VariableName + '" does not exist.';

				if(variable instanceof Variable)
				{
					if(under)
					{
						let error		= variable.validate(application, false);

						if(error)
							return 'Variable "' + this.VariableName + '": ' + error;
					}

					if(variable.ValueOptions)
					{
						for(let i = 0; i < variable.ValueOptions.length; ++i)
						{
							let option = variable.ValueOptions[i];

							if(_.isNil(this.Mappings[option]))
							{
								return 'Mappings are incomplete';
							}
						}
					}

					return null;
				}
				else
					return 'Variable Name "' + this.VariableName + '" is not of type Variable.';
			}
		}
		//#endregion
		//#region icon(): string
		public		icon():																			string
		{
			return 'eliza-icon-alternation';
		}
		//#endregion
		//#region override(Definition) spokenAs: SpokenAs
		public		spokenAs():																		SpokenAs
		{
			return this.SpokenAs || 'Text';
		}
		//#endregion

		static		$type:				string			= 'Alternation';
	}
	//#endregion
	//#region Constant
	export class Constant extends Definition implements IFinal, ISpeakable
	{
		constructor(object?: any)
		{
			super(object);

			this.$type				= Constant.$type;
			this.Value				= _.defaultTo(object && object.Value,				null);
			this.DataType			= 'String';
			this.Formatting			= _.defaultTo(object && object.Formatting,			null);
			this.Presentation		= _.defaultTo(object && object.Presentation,		null);
			this.SpokenAs			= _.defaultTo(object && object.SpokenAs,			null);
			this.SpokenAsCustomPath	= _.defaultTo(object && object.SpokenAsCustomPath,	null);
			this.SuppressCheck		= _.defaultTo(object && object.SuppressCheck,		false);
		}

		public		Value:				string;
		public		get Length()		{ return this.Value ? this.Value.length : 0; }
		public		Formatting:			Formatting;
		public		Presentation:		Presentation;
		public		SpokenAs:			SpokenAs;
		public		SpokenAsCustomPath:	string;
		public		SuppressCheck:		boolean;

		//#region override(Definition) serialize
		public		serialize():		Constant
		{
			return super.serialize() as Constant;
		}
		//#endregion
		//#region override(Definition) legend
		public		legend():																		string
		{
			return 'Constant';
		}
		//#endregion
		//#region override(Definition) summary
		public		summary():																		string
		{
			return this.Value;
		}
		//#endregion
		//#region override(Definition) validate
		public		validate(application: Applications.Application, under: boolean = false):		string
		{
			if(Object.isNullUndefinedOrEmpty(this.Value))
				return 'Value is required.';
			else
				return null;
		}
		//#endregion
		//#region icon(): string
		public		icon():																			string
		{
			return 'eliza-icon-constant';
		}
		//#endregion
		//#region override(Definition) spokenAs: SpokenAs
		public		spokenAs():																		SpokenAs
		{
			return this.SpokenAs || 'Text';
		}
		//#endregion


		static		$type:				string			= 'Constant';
	}
	//#endregion
	//#region DefinitionList
	export class DefinitionList extends Definition
	{
		constructor(object?: any)
		{
			super(object);

			this.$type					= DefinitionList.$type;
			this.Definitions			= _.defaultTo(object && object.Definitions,			[]);
			this.Coordinator			= _.defaultTo(object && object.Coordinator,			'None' as Coordinator);
			this.DataType				= 'DefinitionList';
		}

		public		Definitions:		string[];
		public		Coordinator:		Coordinator;

		//#region override(Definition) serialize
		public		serialize():			DefinitionList
		{
			return super.serialize() as DefinitionList;
		}
		//#endregion
		//#region override(Definition) legend
		public		legend():				string
		{
			return 'Definition List';
		}
		//#endregion
		//#region override(Definition) summary
		public		summary():				string
		{
			return this.Definitions.join(', ');
		}
		//#endregion
		//#region override(Definition) validate
		public		validate(application: Applications.Application, under: boolean = false):		string
		{
			let errors	= [] as string[];

			_.each
			(	this.Definitions,
				function(definition)
				{
					let key	= definition.toLowerCase();

					if(key in application.Definitions)
					{
						if(under)
						{
							let error	= application.Definitions[key].validate(application);
							if(error !== null)
								errors.push(`${definition}: ${error}`);
						}
					}
					else
						errors.push(`${definition} is undefined`);
				}
			)

			if(errors.length > 0)
				return errors.join('; ');
			else
				return null;
		}
		//#endregion
		//#region icon(): string
		public		icon():																			string
		{
			return 'eliza-icon-list';
		}
		//#endregion
		//#region override(Definition) spokenAs: SpokenAs
		public		spokenAs():																		SpokenAs
		{
			return 'List';
		}
		//#endregion

		static		$type:	string	= 'DefinitionList';
	}
	//#endregion
	//#region Parameter
	export class Parameter extends RetrievableDefinition implements ISpeakable
	{
		constructor(object?: any)
		{
			super(object);

			this.$type					= Parameter.$type;
			this.SpokenAs				= <SpokenAs>_.defaultTo(object && object.SpokenAs,	'Text');
			this.SpokenAsCustomPath		= _.defaultTo(object && object.SpokenAsCustomPath,	null);
			this.Size					= _.defaultTo(object && object.Size,				0);
			this.SuppressCheck			= _.defaultTo(object && object.SuppressCheck,		false);
		}

		public		SpokenAs:			SpokenAs;
		public		SpokenAsCustomPath:	string;
		public		Size:				number;
		public		get Length()		{ return this.Size; }
		public		SuppressCheck:		boolean;

		//#region override(RetrievableDefinition) serialize
		public		serialize():		Parameter
		{
			return super.serialize() as Parameter;
		}
		//#endregion
		//#region override(Definition) legend
		public		legend():																		string
		{
			return 'Dynamic Variable';
		}
		//#endregion
		//#region override(Definition) summary
		public		summary():																		string
		{
			return this.SpokenAs;
		}
		//#endregion
		//#region override(Definition) validate
		public		validate(application: Applications.Application, under: boolean = false):		string
		{
			if (this.canEdit() && ((this.RetrieveFrom === 'User') || (this.RetrieveFrom === 'Internal')))
			{
				let isSpeech = application instanceof Applications.SpeechApplication;
				let isSMS = application instanceof Applications.SmsApplication;
				let isEmail = application instanceof Applications.EmailApplication;

				let hasSpokenAs	= !Object.isNullUndefinedOrEmpty(this.SpokenAs) && this.SpokenAs in spokenAsChoices;
				let hasSize		= !Object.isNullUndefinedOrEmpty(this.Size)     && this.Size     !== 0;

				if((!isEmail && !hasSpokenAs) && (isSMS && !hasSize ))
					return 'Spoken As and Maximum Length are required.';
				else
				if(!isEmail && !hasSpokenAs)
					return 'Spoken As is required.';
				else
				if(isSMS && !hasSize)
					return 'Maximum Length is required.';
			}

			return null;
		}
		//#endregion
		//#region override(Definition) spokenAs: SpokenAs
		public		spokenAs():																		SpokenAs
		{
			return this.SpokenAs;
		}
		//#endregion

		static		$type:				string			= 'Parameter';
	}
	//#endregion
	//#region PromptBuilder
	export class PromptBuilder extends Definition
	{
		constructor(object?: any)
		{
			super(object);

			this.DataType				= 'Prompt';
			this.$type					= PromptBuilder.$type;
		}

		public		get Length()		{ return 0; }

		//#region override(Definition) serialize
		public		serialize(): PromptBuilder
		{
			return super.serialize() as PromptBuilder;
		}
		//#endregion
		//#region override(Definition) legend
		public		legend(): string
		{
			return 'Prompt Builder';
		}
		//#endregion
		//#region override(Definition) summary
		public		summary(): string
		{
			return String.empty;
		}
		//#endregion
				//#region override(Definition) validate
		public		validate(application: Applications.Application, under: boolean = false):		string
		{
			return null;
		}
		//#endregion
		//#region icon(): string
		public		icon():																			string
		{
			return 'eliza-icon-builder';
		}
		//#endregion
		//#region override(Definition) spokenAs: SpokenAs
		public		spokenAs():																		SpokenAs
		{
			return null;
		}
		//#endregion
		//#region override(Definition) canApplyFunctions(): boolean
		public		canApplyFunctions():															boolean
		{
			return false;
		}
		//#endregion


		static		$type:				string			= 'PromptBuilder';
	}
	//#endregion
	//#region Schedule
	export class Schedule extends Definition
	{
		constructor(object?: any)
		{
			super(object);

			this.$type					= Schedule.$type;
			this.GMTTimeShift			= _.defaultTo(object && object.GMTTimeShift,		String.empty);
			this.GMTSourceDefinition	= _.defaultTo(object && object.GMTSourceDefinition, null);
			this.Ranges					= _.defaultTo(object && object.Ranges,				new Array<ScheduleRange>());
			this.DataType				= 'Boolean';
		}

		public		GMTTimeShift:		string;
		public		GMTSourceDefinition: string;
		public		Ranges:				Array<ScheduleRange>;
		public		get Length()		{ return 0; }

		//#region override(Definition) serialize
		public		serialize():		Schedule
		{
			return super.serialize() as Schedule;
		}
		//#endregion
		//#region override(Definition) legend
		public		legend():																		string
		{
			return 'Schedule';
		}
		//#endregion
		//#region override(Definition) summary
		public		summary():																		string
		{
			let text	= '';
			let first	= true;

			if(this.Ranges)
			{
				_.each
				(	this.Ranges,
					function(range: ScheduleRange)
					{
						if(first)	first = false; else text += ', ';
						if(range.DaysOfTheWeek[DayOfWeek.Monday])		text += 'Mo';
						if(range.DaysOfTheWeek[DayOfWeek.Tuesday])		text += 'Tu';
						if(range.DaysOfTheWeek[DayOfWeek.Wednesday])	text += 'We';
						if(range.DaysOfTheWeek[DayOfWeek.Thursday])		text += 'Th';
						if(range.DaysOfTheWeek[DayOfWeek.Friday])		text += 'Fr';
						if(range.DaysOfTheWeek[DayOfWeek.Saturday])		text += 'Sa';
						if(range.DaysOfTheWeek[DayOfWeek.Sunday])		text += 'Su';
						text += ' from ' + range.StartTime.slice(0, 5) + ' to ' + range.EndTime.slice(0, 5);
					}
				);
			}
			return text;
		}
		//#endregion
		//#region override(Definition) validate
		public		validate(application: Applications.Application, under: boolean = false):		string
		{
			return null;
		}
		//#endregion
		//#region icon(): string
		public		icon():																			string
		{
			return 'eliza-icon-schedule';
		}
		//#endregion
		//#region override(Definition) spokenAs: SpokenAs
		public		spokenAs():																		SpokenAs
		{
			return null
		}
		//#endregion

		static		$type:				string			= 'Schedule';
	}
	//#endregion
	//#region Synthesized
	export class Synthesized extends Definition
	{
		constructor(object?: any)
		{
			super(object);

			this.$type					= Synthesized.$type;
			this.SynthesisType			= _.defaultTo(object && object.SynthesisType,		<SynthesisType>'Tone');
			this.Duration				= _.defaultTo(object && object.Duration,			600);
			this.Frequency				= _.defaultTo(object && object.Frequency,			440);
			this.Tones					= _.defaultTo(object && object.Tones,				null);
			this.DataType				= 'Prompt';
		}

		public		SynthesisType:			SynthesisType;
		public		Duration:				number;
		public		Frequency:				number;
		public		Tones:					string;
		public		get Length()			{ return 0; }

		//#region override(Definition) serialize
		public		serialize():			Synthesized
		{
			return super.serialize() as Synthesized;
		}
		//#endregion
		//#region override(Definition) legend
		public		legend():																		string
		{
			return 'Synthesized';
		}
		//#endregion
		//#region override(Definition) summary
		public		summary():																		string
		{
			switch(this.SynthesisType)
			{
				case 'Tone':	return `Tone: ${this.Frequency}Hz/${this.Duration}ms`;
				case 'Silence':	return `Silence: ${this.Duration}ms`;
				case 'DTMF':	return `DTMF: ${this.Tones}`;
			}
		}
		//#endregion
		//#region override(Definition) validate
		public		validate(application: Applications.Application, under: boolean = false):	string
		{
			let	errorMessage	= null;

			if(!errorMessage && !synthesisType[this.SynthesisType])
				errorMessage	= 'Synthesis Type is required.';

			if(!errorMessage)
			{
				if(this.SynthesisType === 'Tone')
				{
					if(this.Frequency < 20 || this.Frequency > 20000)
						errorMessage	= 'Frequency must be in the range of 20Hz to 20000Hz';
				}
				else
				if(this.SynthesisType === 'DTMF')
				{
					if(!(/[0-9#*]+/.test(this.Tones)))
						errorMessage	= 'Tones must consist of the symbols 0-9, # and *';
				}
			}

			if(!errorMessage)
			{
				if(this.Duration < 100 || this.Duration > 5000)
					errorMessage	= 'Duration must be between 100ms and 5s';
			}

			return errorMessage;
		}
		//#endregion
		//#region icon(): string
		public		icon():																			string
		{
			return 'eliza-icon-synthesized';
		}
		//#endregion
		//#region override(Definition) spokenAs: SpokenAs
		public		spokenAs():																		SpokenAs
		{
			return null;
		}
		//#endregion
		//#region override(Definition) canApplyFunctions(): boolean
		public		canApplyFunctions():															boolean
		{
			return false;
		}
		//#endregion

		static		$type:					string			= 'Synthesized';
	}
	//#endregion
	//#region Variable
	export class Variable extends RetrievableDefinition implements ISpeakable
	{
		constructor(object?: any)
		{
			super(object);

			this.$type					= Variable.$type;
			this.ValueOptions			= _.defaultTo(object && object.ValueOptions,		new Array<string>());
			this.Language				= _.defaultTo(object && object.Language,			null);
			this.DataType				= 'String';
			this.SpokenAs				= _.defaultTo(object && object.SpokenAs,			null);
			this.SpokenAsCustomPath		= _.defaultTo(object && object.SpokenAsCustomPath,	null);
			this.SuppressCheck			= _.defaultTo(object && object.SuppressCheck,		false);
		}

		public		ValueOptions:			Array<string>;
		public		Language:				string;
		public		SpokenAs:				SpokenAs;
		public		SpokenAsCustomPath:		string;
		public		get Length()			{ return Math.max.apply(Math, _.map(this.ValueOptions, (v) => v.length)); }
		public		SuppressCheck:			boolean;

		//#region override(RetreivableDefinition) serialize
		public		serialize():			Variable
		{
			return super.serialize() as Variable;
		}
		//#endregion
		//#region override(Definition)
		public		legend():																		string
		{
			return 'Variable';
		}
		//#endregion
		//#region override(Definition) summary
		public		summary()
		{
			let valueOptions	= String.empty;

			if(this.ValueOptions)
			{
				let first			= true;

				$.each
				(	this.ValueOptions,
					function(i, text)
					{
						if(!first) valueOptions += ' | ';
						valueOptions += text;
						first = false;
					}
				);
			}

			return valueOptions;
		}
		//#endregion
		//#region override(Definition) validate
		public		validate(application: Applications.Application, under: boolean = false):		string
		{
			if(!this.ValueOptions || this.ValueOptions.length === 0)
				return 'Must have at least one option.';
			else
				return null;
		}
		//#endregion
		//#region override(Definition) spokenAs: SpokenAs
		public		spokenAs():																		SpokenAs
		{
			return this.SpokenAs || 'Text';
		}
		//#endregion

		static		$type:					string			= 'Variable';
	}
	//#endregion

	//#region deserialize
	export function deserialize(object: any): Definition
	{
		if(object)
		{
			if(object instanceof Definition)
				return object;
			else
			switch(object.$type)
			{
				case Alternation.$type:		return new Alternation(object);
				case Constant.$type:		return new Constant(object);
				case DefinitionList.$type:	return new DefinitionList(object);
				case Parameter.$type:		return new Parameter(object);
				case PromptBuilder.$type:	return new PromptBuilder(object);
				case Schedule.$type:		return new Schedule(object);
				case Synthesized.$type:		return new Synthesized(object);
				case Variable.$type:		return new Variable(object);
				default:
					throw new TypeError(`Definition has unrecognized $type "${object.$type}"`);
			}
		}
		else
			return null;
	}
	//#endregion

	//#region validate
	/**
	 * Determines if the definition name supplied exists and is valid.
	 * Returns an error message for the first error found and null if it is valid.
	 * @param definitionName
	 * @param application
	 */
	export function validate(definitionName: string, application: Applications.Application, required: boolean): string
	{
		if (Object.isNullUndefinedOrEmpty(definitionName))
			return required ? 'A Definition is required.' : null;
		let def = application.Definitions[definitionName.toLowerCase()];
		if (!def)
			return `The Definition named ${definitionName} is not defined.`;
		return def.validate(application, true);
	}
	//#endregion

	//#region _displayAs
	//const _displayAs		=
	//{
	//	UpperCase:				'Upper Case',
	//	LowerCase:				'Lower Case',
	//	CapitalCase:			'Capitalize First Letter',
	//	TitleCase:				'Capitalize First Letter of Each Word',
	//	Email:					'Email Address',
	//	Web:					'Web Address',
	//	Date:					'Date',
	//	Time:					'Time',
	//	DateTime:				'Date & Time',
	//	Phone:					'Phone Number'
	//};
	//#endregion _displayAs

	//#region _parseTime
	function _parseTime(time)
	{
		let sign	= time[0] === '-' ? (time = time.substr(1), -1) : 1;
		let parts	= time.split(':');

		return sign * (+parts[0] * 60 * 60) + +parts[1] * 60 + +parts[2];
	}
	//#endregion
	//#region _withinHours
	function _withinHours(now, start, end)
	{
		let moment	= now.getSeconds() + now.getMinutes() * 60 + now.getHours() * 60 * 60;

		return moment >= _parseTime(start) && moment <= _parseTime(end);
	}
	//#endregion
	//#region fromQuestion
	export function fromQuestion(label: string, semantics: Array<string>, language: string): Definitions.Definition;
	export function fromQuestion(question: ModuleComponents.Question, language: string): Definitions.Definition;
	export function fromQuestion(...args: any[]): Definitions.Definition
	{
		let	question:	ModuleComponents.Question;
		let language:	string;

		if(args[0] instanceof ModuleComponents.Question)
		{
			question	= args[0];
			language	= args[1];
		}
		else
		{
			question	= new ModuleComponents.Question({ QuestionLabel: args[0], Semantics: args[1] });
			language	= args[2];
		}

		let variable			= new Variable();
		variable.Name			= Definitions.questionPrefix + question.QuestionLabel;
		variable.ValueOptions	= question.operativeSemantics();
		variable.RetrieveFrom	= 'Question';
		variable.ReadOnly		= true;
		variable.Language		= language;

		return variable;
	}
	//#endregion


	//#region resolve
	interface ResolveArguments
	{
		name:				string;
		profile:			StringDictionary<string>;
		definitions:		StringDictionary<Definition>;
		asCondition?:		boolean;
		spokenAs?:			Definitions.SpokenAs;
		functions?:			Functions.Function[];
		applySpeakAs?:		boolean;	// when true, wraps the result in a call to the SpeakAs function
		language:			string;
	}

	export interface Resolution
	{
		definitionType:		string;
		value:				string;	//FIXME this value maybe should be a Functions.Value
		datatype:			Definitions.DataType;
		speak:				string;
		defined:			boolean;
		definition:			Definition;
		filterUsed:			string;
	}

	export function resolve(args: ResolveArguments): Resolution
	{
		let name			= args.name								as string;
		let profile			= args.profile							as StringDictionary<string>;
		let definitions		= args.definitions						as StringDictionary<Definition>;
		let asCondition		= _.defaultTo(args.asCondition,	false)	as boolean;
		let spokenAs		= spokenAsXlate[_.defaultTo(args.spokenAs,	null)];
		let functions		= _.defaultTo(args.functions,	null)	as Functions.Function[];
		let language		= args.language							as string;

		let key				= name.toLowerCase();
		let definition		= definitions[key];
		let definitionType	= null as string;
		let value			= null as Functions.Value;
		let text			= null as string;
		let filterUsed		= null as string;

		if(definition)
		{
			definitionType = definition.$type.toLowerCase();
			if(definition instanceof Alternation)
			{
				let data	= resolve({ name: definition.VariableName, profile: profile, definitions: definitions, asCondition: asCondition, language: language});

				value		= new Functions.Value(definition.Mappings[data.value], definition.DataType);
				filterUsed  = data.filterUsed;
			}
			else
			if(definition instanceof DefinitionList)
			{
				value		= new Functions.Value(definition.Definitions, definition.DataType);
				filterUsed	= null;
			}
			else
			if(definition instanceof Constant)
			{
				value	= new Functions.Value(definition.Value, definition.DataType);
			}
			else
			if(definition instanceof Synthesized)
			{
				value	= new Functions.Value(definition.SynthesisType, definition.DataType);
			}
			else
			if(!_.isNil(profile) && Object.isNullUndefinedOrWhitespace(profile[name]))
			{
				switch(name)
				{
					case 'System CallType':				value	= new Functions.Value('Outbound',									definition.DataType);		break;
					case 'System Date':					value	= new Functions.Value(new Date().format('MM/DD/YYYY'),				definition.DataType);		break;
					case 'System InboundNumber':		value	= new Functions.Value('800-555-1212',								definition.DataType);		break;
					case 'System MatchingRecordsFound':	value	= new Functions.Value(1,											definition.DataType);		break;
					case 'System MessageCount':			value	= new Functions.Value(0,											definition.DataType);		break;
					case 'System TimeOfDay':			value	= new Functions.Value(new Date().getHours() >= 17 ? 'PM' : 'AM',	definition.DataType);		break;
					default:							value	= new Functions.Value(null,											definition.DataType);		break;
				}
			}
			else
			{
				value		= new Functions.Value(profile[name],	definition.DataType);
				filterUsed	= name;
			}

			if(!_.isNil(value) && !_.isNil(value.data))
			{
				if(_.isNil(functions) || functions.length === 0)
				{
					if(definition instanceof DefinitionList)
						value.coordinate(asCondition ? 'Count' : definition.Coordinator, definitions, language, profile);
				}
				else
				{
					_.each
					(	functions,
						function(fn)
						{
							[ value, spokenAs ] = fn.evaluate(definition, value, language, definitions, profile);
						}
					);
				}

				if(args.spokenAs) spokenAs = args.spokenAs;

				if(value.datatype === 'DefinitionList')
				{
					let	list	= [] as string[];

					_.each
					(	value.data as string[],
						function(definitionName)
						{
							if(!Object.isNullUndefinedOrWhitespace(definitionName))
							{
								let r = resolve({ name: definitionName, profile: profile, definitions: definitions, spokenAs: spokenAs, language: language });
								if(r.defined)
									list.push(r.value, ', ');
							}
						}
					);
					list.pop();	// get rid of the trailing comma

					if(list.length > 1)
					{
						switch(value.coordinator)
						{
							case 'And':		list[list.length - 2] = ` ${Languages.get(language).Translate('and')} `;	break;
							case 'Or':		list[list.length - 2] = ` ${Languages.get(language).Translate('or')} `;		break;
						}
					}

					value	= new Functions.Value(list.join(String.empty), 'String');
					text	= value.data;
				}
				else


			//if(definition instanceof Schedule)
			//{
			//	if(name in values && values[name])
			//	{
			//		value		= new Functions.Value(values[name], 'Boolean');	//TODO ???
			//		filterUsed	= name;
			//	}
			//	else
			//	{
			//		let now		= new Date();
			//		let active	= false;
			//		let timeShift = definition.GMTTimeShift;
			//		if (definition.GMTSourceDefinition && values[definition.GMTSourceDefinition])
			//		{
			//			timeShift = values[definition.GMTSourceDefinition];
			//			filterUsed = definition.GMTSourceDefinition;
			//		}

			//		now.setTime(now.getTime() + now.getTimezoneOffset() * 60 * 1000 + _parseTime(timeShift) * 1000);
			//		for(let i = 0; i < definition.Ranges.length; ++i)
			//		{
			//			let range	= definition.Ranges[i];

			//			if(range.DaysOfTheWeek[['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][now.getDay()]])
			//			{
			//				if(_withinHours(now, range.StartTime, range.EndTime))
			//				{
			//					active	= true;
			//					break;
			//				}
			//			}
			//		}
			//		value	= active ? 'true' : 'false';
			//	}
			//}
			//else
				{
					if (!_.isNil(value.data))
					{
						if (args.applySpeakAs)
						{
							text = _.isNil(spokenAs)
								? speakAs(value, definition.spokenAs())
								: speakAs(value, spokenAs);
						}
						else
							text = value.data.toString();
					}
				}
			}
		}
		else
		{
			text			= null;
			definitionType	= 'undefined';
		}

return	{
			definitionType:		definitionType,
			value:				text,
			datatype:			value && value.datatype,
			speak:				text || name,
			defined:			!Object.isNullUndefinedOrWhitespace(text),
			definition:			definition,
			filterUsed:			_.defaultTo(filterUsed, _.defaultTo(definition && definition.Name, null))
		};
	}
	//#endregion

	const pronunciation	=
	{
		'a':	'ay',			//alpha(alfa)	al-fah
		'b':	'bee',			//bravo			brah-voh
		'c':	'cee',			//charlie		char-lee		(shar-lee)
		'd':	'dee',			//delta			dell-tah
		'e':	'ee',			//echo			eck-oh
		'f':	'eff',			//foxtrot		foks-trot
		'g':	'gee',			//golf			golf
		'h':	'aitch',		//hotel			hoh-tel
		'i':	'eye',			//india			in-dee-ah
		'j':	'jay',			//juliet		jew-lee-ett
		'k':	'kay',			//kilo			key-loh
		'l':	'ell',			//lima			lee-mah
		'm':	'em',			//mike			mike
		'n':	'en',			//november		no-vem-ber
		'o':	'oh',			//oscar			oss-cah
		'p':	'pee',			//papa			pah-pah
		'q':	'keq',			//quebec		keh-beck
		'r':	'arr',			//romeo			row-me-oh
		's':	'ess',			//sierra		see-air-rah
		't':	'tee',			//tango			tang-go
		'u':	'you',			//uniform		you-nee-form	(oo-nee-form)
		'v':	'vee',			//victor		vik-tah
		'w':	'double-you',	//whiskey		wiss-key
		'x':	'ex',			//x-ray			ecks-ray
		'y':	'wye',			//yankee		yang-key
		'z':	'zee',			//zulu			zoo-loo
		'0':	'zero',			//zero			zee-ro
		'1':	'one',			//one			wun
		'2':	'two',			//two			too
		'3':	'three',		//three			tree
		'4':	'four',			//four			fow-er
		'5':	'five',			//fixe			fife
		'6':	'six',			//six			six
		'7':	'seven',		//seven			sev-en
		'8':	'eight',		//eight			ait
		'9':	'nine',			//nine			nin-er
	}

	export function speakAs(value: Functions.Value, spokenAs: Definitions.SpokenAs): string
	{

		switch(spokenAs)
		{
			case 'Date':
				return new Date(Date.parse(value.data)).format('MMMM D YYYY');

			case 'Time':
				return new Date(Date.parse(value.data)).format('hh:mm AM');

			case 'Year':
				if(value.datatype === 'Number')
					return value.data.toString();
				else
					return new Date(Date.parse(value.data)).format('YYYY');

			case 'Month':
				if(value.datatype === 'Number')
					return value.data.toString();
				else
					return new Date(Date.parse(value.data)).format('MMMM');

			case 'DateMDY':
				return new Date(Date.parse(value.data)).format('MMMM D YYYY');

			case 'Digits':
			case 'AlphaDigits':
				return _.join(_.map(value.data.toString(), (v: string) => _.defaultTo(pronunciation[v.toLowerCase()], v)), ' ');

			case 'DTMF':
				throw new Error('DTMF not implemented');

			default:
				return value.data.toString();;
		}
	}
	//#endregion
	//#region filterForDates
	/**
	 * Creates a new dictionary containing a subset of the source. It retains the following:
	 * Dynamic Variables with SpokenAs = Date or Date (MDY)
	 * Constants that match the pattern: MM/dd/yyyy, where MM and dd could be 1 or 2 digits.
	 * @param source
	 */
	export function filterForDates(source: StringDictionary<Definition>): StringDictionary<Definition>
	{
		let re = /^(\d{1,2}\/\d{1,2}\/\d{4})|(\d{1,2}\/\d{1,2})|(\d{1,2}\/\d{4})$/;
		let result: StringDictionary<Definition> = {};
		for (let i in source)
		{
			let def = source[i];
			if (def instanceof Parameter)
			{
				switch (def.SpokenAs)
				{
					case 'Date':
					case 'DateMDY':
						result[i] = def;
						break;
				}
			}
			else if (def instanceof Constant)
			{
				if (re.test(def.Value))
					result[i] = def;
			}
		}
		return result;
	}
	//#endregion

	export function includeInDropDown(definition: Definition, lang: string)
	{
		let retrieveFrom = definition instanceof RetrievableDefinition ? definition.RetrieveFrom : null;
		if
		(		!retrieveFrom					||
				retrieveFrom === 'User'			||
				retrieveFrom === 'System'		||
				retrieveFrom === 'Question'		||
				retrieveFrom === 'Internal'
		)
		{
			if(definition instanceof Definitions.Variable)
			{
				if(!lang || !definition.Language || definition.Language === lang)
					return true;
			}
			else
				return true;
		}
		return false;
	}

	/**
	For any class that holds definition names, except for the Definition classes themselves.
	*/
	export interface DefinitionNameHost
	{
		/**
		Returns all definition names found in the implementer.
		It can be a case insensitive match, as many implementers store definition names in lowercase.
		@returns An empty array if there are none, or all names found. Duplicates are permitted.
		*/
		scanDefinitions(): Array<string>;
		/**
		Renames definitions that match originalName.
		@originalName - The definition name prior to renaming. Case sensitive.
		@newName - The new definition name.
		@returns When true, a rename occurred. When false, there was not change.
		*/
		renameDefinition(originalName: string, newName: string):	boolean

	}

	/**
	 * Takes a definition name that is a case sensitive match to an existing name
	 * and returns the actual name. Generally used after a call to scanDefinitions.
	 * @param name
	 * @param app
	 * @returns The fixed name. If the name simply did not exist in the app, it is returned unchanged.
	 */
	export function fixDefinitionName(name: string, app: Applications.Application): string
	{
		let def = app.Definitions[name];

		return def ? def.Name : name;
	}

	/**
	 * A wrapper around scanDefinitions that fixes its results and adds them into the destination array.
	 * It does not add duplicates.
	 * @param source
	 * @param destination
	 * @param app
	 * @returns when true, at least one name was added.
	 */
	export function addDefinitionsNames(source: DefinitionNameHost, destination: Array<string>, app: Applications.Application): boolean
	{
		let added = false;
		let defs = source.scanDefinitions();
		if (defs)
			for (let i = 0; i < defs.length; i++)
			{
				let fixedName = fixDefinitionName(defs[i], app);
				if (destination.indexOf(fixedName) == -1)
				{
					destination.push(fixedName);
					added = true;
				}
			}
		return added;
	}

	/**
	 * Determines if the definition implements the IFormatAndPresent interface.
	 * and is available for a specific application.
	 * @param def
	 * @param app - If null, doesn't care about application type.
	 */
	export function supportsFormattingAndPresentation(def: Definitions.Definition, app?: Applications.Application): boolean
	{
		if (!_.isNil(app) && !(app instanceof Applications.EmailApplication) &&	!(app instanceof Applications.SmsApplication))
			return false;
		switch (def.$type)
		{
			case Alternation.$type:
			case Parameter.$type:
			case Variable.$type:
			case Constant.$type:
				return true;
			default:
				return false;
		}
	}

	/**
	 * A typecast function.
	 * @param def
	 * @returns the typecasted definition. If the def doesn't implement IFormatAndPresent, it returns null.
	 */
	export function toStringOutputFormatting(def: Definitions.Definition) : IFinal
	{
		return supportsFormattingAndPresentation(def) ? <Definitions.IFinal> <any>def : null;
	}
}
