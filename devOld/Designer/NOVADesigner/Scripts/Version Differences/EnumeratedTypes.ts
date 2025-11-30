namespace VersionDifferences
{
	/**
	Registers all enumerated types used by VersionDifferences with the EnumTypeMapsFactory.
	*/

/**
	Eliza.Nova.Common.ApplicationContent.Objects.Conditions.ConditionOperator
*/
	export enum ConditionOperatorEnum
	{
		UNKNOWN = 0,
		IS = 1,
		ISNOT = 2,
		GREATERTHAN = 3,
		LESSTHAN = 4,
		GREATERTHANOREQUALTO = 5,
		LESSTHANOREQUALTO = 6,
		EMPTY = 7,
		NOTEMPTY = 8,
		ISOPEN = 9,
		ISCLOSED = 10,

		DATEON = 100,
		DATEAFTER = 101,
		DATEBEFORE = 102,
		DATEONORAFTER = 103,
		DATEONORBEFORE = 104,
		DATENOTON = 150,

		DATEINTERVALIS = 200,
		DATEINTERVALISATLEAST = 201,
		DATEINTERVALISWITHIN = 202
	}

	let enumTypeMap: Factories.EnumTypeMap = {};
	enumTypeMap[ConditionOperatorEnum.UNKNOWN] = '';
	enumTypeMap[ConditionOperatorEnum.IS] = 'IS';
	enumTypeMap[ConditionOperatorEnum.ISNOT] = 'IS NOT';
	enumTypeMap[ConditionOperatorEnum.GREATERTHAN] = 'GREATER THAN';
	enumTypeMap[ConditionOperatorEnum.LESSTHAN] = 'LESS THAN';
	enumTypeMap[ConditionOperatorEnum.GREATERTHANOREQUALTO] = 'GREATER THAN OR EQUAL TO';
	enumTypeMap[ConditionOperatorEnum.LESSTHANOREQUALTO] = 'LESS THAN OR EQUAL TO';
	enumTypeMap[ConditionOperatorEnum.EMPTY] = 'IS EMPTY';	
	enumTypeMap[ConditionOperatorEnum.NOTEMPTY] = 'IS NOT EMPTY';	
	enumTypeMap[ConditionOperatorEnum.ISOPEN] = 'IS OPEN';
	enumTypeMap[ConditionOperatorEnum.ISCLOSED] = 'IS CLOSED';
	enumTypeMap[ConditionOperatorEnum.DATEON] = 'ON';
	enumTypeMap[ConditionOperatorEnum.DATEAFTER] = 'AFTER';
	enumTypeMap[ConditionOperatorEnum.DATEBEFORE] = 'BEFORE';
	enumTypeMap[ConditionOperatorEnum.DATEONORAFTER] = 'ON OR AFTER';
	enumTypeMap[ConditionOperatorEnum.DATEONORBEFORE] = 'ON OR BEFORE';
	enumTypeMap[ConditionOperatorEnum.DATENOTON] = 'NOT ON';
	enumTypeMap[ConditionOperatorEnum.DATEINTERVALIS] = 'IS';
	enumTypeMap[ConditionOperatorEnum.DATEINTERVALISATLEAST] = 'IS AT LEAST';
	enumTypeMap[ConditionOperatorEnum.DATEINTERVALISWITHIN] = 'IS WITHIN';

	Factories.EnumTypeMapsFactory.define(Declarations.ThemeName.FriendlyNames, 'Eliza.Nova.Common.ApplicationContent.Objects.Conditions.ConditionOperator', enumTypeMap);	 


/**
	Eliza.Nova.Common.ApplicationContent.Objects.Conditions.ConditionConjunction
*/
	export enum ConditionConjunctionEnum
	{
		UNKNOWN = 0,
		AND = 1,
		OR = 2,
	}

	enumTypeMap = {};
	enumTypeMap[ConditionConjunctionEnum.UNKNOWN] = 'UNKNOWN';
	enumTypeMap[ConditionConjunctionEnum.AND] = 'All';
	enumTypeMap[ConditionConjunctionEnum.OR] = 'Any';
	Factories.EnumTypeMapsFactory.define(null, 'Eliza.Nova.Common.ApplicationContent.Objects.Conditions.ConditionConjunction', enumTypeMap);	 

/**
	Eliza.Nova.Common.ApplicationContent.Objects.Conditions.ConditionDateElements
*/
	export enum ConditionDateElementsEnum
	{
		UNKNOWN = 0,
		DATE = 1,
		MONTHDAY = 2,
		MONTHYEAR = 3,
		MONTH = 4,
		DAYOFWEEK = 5,
		DAYINMONTH = 6,

	}

	enumTypeMap = {};
	enumTypeMap[ConditionDateElementsEnum.UNKNOWN] = '';
	enumTypeMap[ConditionDateElementsEnum.DATE] = 'Using Date';
	enumTypeMap[ConditionDateElementsEnum.MONTHDAY] = 'Using Month Day';
	enumTypeMap[ConditionDateElementsEnum.MONTHYEAR] = 'Using Month Year';
	enumTypeMap[ConditionDateElementsEnum.MONTH] = 'Using Month';
	enumTypeMap[ConditionDateElementsEnum.DAYOFWEEK] = 'Using Day of Week';
	enumTypeMap[ConditionDateElementsEnum.DAYINMONTH] = 'Using Day in Month';

	Factories.EnumTypeMapsFactory.define(Declarations.ThemeName.FriendlyNames, 'Eliza.Nova.Common.ApplicationContent.Objects.Conditions.ConditionDateElements', enumTypeMap);	 


/**
	Eliza.Nova.Common.ApplicationContent.Objects.Conditions.ConditionConjunction
*/
	export enum ConditionDateRelationOperatorEnum
	{
		UNKNOWN = 0,
		BEFORE = 1,
		AFTER = 2,
		BEFOREORAFTER = 3
	}

	enumTypeMap = {};
	enumTypeMap[ConditionDateRelationOperatorEnum.UNKNOWN] = 'UNKNOWN';
	enumTypeMap[ConditionDateRelationOperatorEnum.BEFORE] = 'BEFORE';
	enumTypeMap[ConditionDateRelationOperatorEnum.AFTER] = 'AFTER';
	enumTypeMap[ConditionDateRelationOperatorEnum.BEFOREORAFTER] = 'BEFORE OR AFTER';
	Factories.EnumTypeMapsFactory.define(null, 'Eliza.Nova.Common.ApplicationContent.Objects.Conditions.ConditionDateRelationOperator', enumTypeMap);	 

/**
	Eliza.Nova.Common.ApplicationContent.Objects.Conditions.ConditionDateElements
*/
	export enum ConditionDateIntervalElementsEnum
	{
		UNKNOWN = 0,
		DATE = 1,
		DATEWITHOUTYEAR = 2,

	}

	enumTypeMap = {};
	enumTypeMap[ConditionDateIntervalElementsEnum.UNKNOWN] = '';
	enumTypeMap[ConditionDateIntervalElementsEnum.DATE] = 'Using Date';
	enumTypeMap[ConditionDateIntervalElementsEnum.DATEWITHOUTYEAR] = 'Using Date without Year';

	Factories.EnumTypeMapsFactory.define(Declarations.ThemeName.FriendlyNames, 'Eliza.Nova.Common.ApplicationContent.Objects.Conditions.ConditionIntervalDateElements', enumTypeMap);	 

/**
	Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents.LoopType
*/
	export enum LoopTypeEnum
	{
		Count = 0,
		Time = 1
	}

	enumTypeMap = {};
	enumTypeMap[LoopTypeEnum.Count] = 'Count';
	enumTypeMap[LoopTypeEnum.Time] = 'Time';
	Factories.EnumTypeMapsFactory.define(null, 'Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents.LoopType', enumTypeMap);	 


/**
	Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents.ModuleActionType
*/
	export enum ActionTypeEnum
	{
		UNKNOWN = 0,
		ExitModule = 1,
		ExitLoop = 2,
		EndCall = 3,
		GetUsersByPhone = 4,
		GetUsersByMrn = 5,
		SetCallResult = 6,
		SetNextInboundUser = 7,
		SetLanguage = 8,
		SetDefinition = 9,
		Delay = 10,
		Hold = 11,
		ResetUser = 12,
		StarTransfer = 13,
	}

	enumTypeMap = {};
	enumTypeMap[ActionTypeEnum.UNKNOWN] = 'UNKNOWN';
	enumTypeMap[ActionTypeEnum.ExitModule] = 'ExitModule';
	enumTypeMap[ActionTypeEnum.ExitLoop] = 'ExitLoop';
	enumTypeMap[ActionTypeEnum.EndCall] = 'EndCall';
	enumTypeMap[ActionTypeEnum.GetUsersByPhone] = 'GetUsersByPhone';
	enumTypeMap[ActionTypeEnum.GetUsersByMrn] = 'GetUsersByMrn';
	enumTypeMap[ActionTypeEnum.SetCallResult] = 'SetCallResult';
	enumTypeMap[ActionTypeEnum.SetNextInboundUser] = 'SetNextInboundUser';
	enumTypeMap[ActionTypeEnum.SetLanguage] = 'SetLanguage';
	enumTypeMap[ActionTypeEnum.SetDefinition] = 'SetDefinition';
	enumTypeMap[ActionTypeEnum.Delay] = 'Delay';
	enumTypeMap[ActionTypeEnum.Hold] = 'Hold';
	enumTypeMap[ActionTypeEnum.ResetUser] = 'ResetUser';
	enumTypeMap[ActionTypeEnum.StarTransfer] = 'StarTransfer';
	Factories.EnumTypeMapsFactory.define(null, 'Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents.ModuleActionType', enumTypeMap);	 


	enumTypeMap = {};
	enumTypeMap[ActionTypeEnum.UNKNOWN] = 'UNKNOWN';
	enumTypeMap[ActionTypeEnum.ExitModule] = 'Exit Module';
	enumTypeMap[ActionTypeEnum.ExitLoop] = 'Exit Loop';
	enumTypeMap[ActionTypeEnum.EndCall] = 'End Call';
	enumTypeMap[ActionTypeEnum.GetUsersByPhone] = 'Get Users By Phone';
	enumTypeMap[ActionTypeEnum.GetUsersByMrn] = 'Get Users By Mrn';
	enumTypeMap[ActionTypeEnum.SetCallResult] = 'Set Call Result';
	enumTypeMap[ActionTypeEnum.SetNextInboundUser] = 'Set Next Inbound User';
	enumTypeMap[ActionTypeEnum.SetLanguage] = 'Set Language to';
	enumTypeMap[ActionTypeEnum.SetDefinition] = 'Set';
	enumTypeMap[ActionTypeEnum.Delay] = 'Delay';
	enumTypeMap[ActionTypeEnum.Hold] = 'Hold';
	enumTypeMap[ActionTypeEnum.ResetUser] = 'Reset User';
	enumTypeMap[ActionTypeEnum.StarTransfer] = 'Star Transfer';
	Factories.EnumTypeMapsFactory.define(Declarations.ThemeName.FriendlyNames, 'Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents.ModuleActionType', enumTypeMap);	 

/**
	Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents.CallResult
*/
	export enum CallResult
	{
		UNKNOWN = 0,
		CORRECT_PERSON = 1,
		INBOUND = 2,
		MSG_HUMAN = 3,
		MSG_MACHINE = 4,
		MSG_DECLINED = 5,
		WRONG_NUMBER = 6,
		NO_CONTINUE = 7,
		DONT_CALL = 8,
	}
	enumTypeMap = {};
	enumTypeMap[CallResult.UNKNOWN] = 'UNKNOWN';
	enumTypeMap[CallResult.CORRECT_PERSON] = 'CORRECT_PERSON';
	enumTypeMap[CallResult.INBOUND] = 'INBOUND';
	enumTypeMap[CallResult.MSG_HUMAN] = 'MSG_HUMAN';
	enumTypeMap[CallResult.MSG_MACHINE] = 'MSG_MACHINE';
	enumTypeMap[CallResult.MSG_DECLINED] = 'MSG_DECLINED';
	enumTypeMap[CallResult.WRONG_NUMBER] = 'WRONG_NUMBER';
	enumTypeMap[CallResult.NO_CONTINUE] = 'NO_CONTINUE';
	enumTypeMap[CallResult.DONT_CALL] = 'DONT_CALL';
	Factories.EnumTypeMapsFactory.define(Declarations.ThemeName.Default, 'Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents.CallResult', enumTypeMap);	 


/**
	Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents.QuestionType
*/
	export enum QuestionTypeEnum
	{
		Normal = 0,
		OpenEnded = 1,
		Hold = 2
	}

	enumTypeMap = {};
	enumTypeMap[QuestionTypeEnum.Normal] = 'Normal';
	enumTypeMap[QuestionTypeEnum.OpenEnded] = 'OpenEnded';
	enumTypeMap[QuestionTypeEnum.Hold] = 'Hold';
	Factories.EnumTypeMapsFactory.define(Declarations.ThemeName.Default, 'Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents.QuestionType', enumTypeMap);	 

	enumTypeMap = {};
	enumTypeMap[QuestionTypeEnum.Normal] = 'Normal';
	enumTypeMap[QuestionTypeEnum.OpenEnded] = 'Open Ended';
	enumTypeMap[QuestionTypeEnum.Hold] = 'Hold';
	Factories.EnumTypeMapsFactory.define(Declarations.ThemeName.FriendlyNames, 'Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents.QuestionType', enumTypeMap);	 


/**
	Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents.VerificationType
*/

	export enum VerificationTypeEnum
	{
		UNKNOWN = 0,
		DATEOFBIRTH = 1,
		YEAR = 2,
		ZIPCODE = 3,
		NUMBER = 4,
	}
	enumTypeMap = {};
	enumTypeMap[VerificationTypeEnum.UNKNOWN] = 'Normal';
	enumTypeMap[VerificationTypeEnum.DATEOFBIRTH] = 'Date of Birth';
	enumTypeMap[VerificationTypeEnum.YEAR] = 'Year';
	enumTypeMap[VerificationTypeEnum.ZIPCODE] = 'Zip Code';
	enumTypeMap[VerificationTypeEnum.NUMBER] = 'Number';
	Factories.EnumTypeMapsFactory.define(Declarations.ThemeName.FriendlyNames, 'Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents.VerificationType', enumTypeMap);	 

/**
	Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents.TransferType
*/

	export enum TransferTypeEnum
	{
		UNKNOWN = 0,
		TRANSFER = 1,
		TRANSFER_WHISPER = 2,
		TRANSFER_INTERACTIVE = 3,
		TRANSFER_LIVEAGENT = 4
	}

	enumTypeMap = {};
	enumTypeMap[TransferTypeEnum.UNKNOWN] = 'UNKNOWN';
	enumTypeMap[TransferTypeEnum.TRANSFER] = 'Transfer';
	enumTypeMap[TransferTypeEnum.TRANSFER_WHISPER] = 'Transfer with Whisper';
	enumTypeMap[TransferTypeEnum.TRANSFER_INTERACTIVE] = 'Interactive Transfer';
	enumTypeMap[TransferTypeEnum.TRANSFER_LIVEAGENT] = 'Live Agent';
	Factories.EnumTypeMapsFactory.define(Declarations.ThemeName.Default, 'Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents.TransferType', enumTypeMap);	 

	enumTypeMap = {};
	enumTypeMap[TransferTypeEnum.UNKNOWN] = 'UNKNOWN';
	enumTypeMap[TransferTypeEnum.TRANSFER] = 'Transfer';
	enumTypeMap[TransferTypeEnum.TRANSFER_WHISPER] = 'Transfer with Whisper';
	enumTypeMap[TransferTypeEnum.TRANSFER_INTERACTIVE] = 'Interactive Transfer';
	enumTypeMap[TransferTypeEnum.TRANSFER_LIVEAGENT] = 'Live Agent';
	Factories.EnumTypeMapsFactory.define(Declarations.ThemeName.FriendlyNames, 'Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents.TransferType', enumTypeMap);	 

/**
	Eliza.Nova.Common.ApplicationContent.Objects.Definitions.RetrieveFrom
*/
	export enum RetrieveFrom
	{
		UNKNOWN = 0,
		User = 1,
		System = 2,
		Question = 3,
		Internal = 4,
	}

	enumTypeMap = {};
	enumTypeMap[RetrieveFrom.UNKNOWN] = "Unknown";
	enumTypeMap[RetrieveFrom.User] = "User";					
	enumTypeMap[RetrieveFrom.System] = "System";					
	enumTypeMap[RetrieveFrom.Question] = "Question";					
	enumTypeMap[RetrieveFrom.Internal] = "Internal";		

	Factories.EnumTypeMapsFactory.define(Declarations.ThemeName.Default, 'Eliza.Nova.Common.ApplicationContent.Objects.Definitions.RetrieveFrom', enumTypeMap);	
	 
/**
	Eliza.Nova.Common.ApplicationContent.Objects.Definitions.SpokenAs
*/
	export enum SpokenAs
	{
		None=0,
		FirstName= 1,		
		LastName= 2,		
		FullName= 3,		
		Phone= 4,			
		Address= 5,		
		Text= 6,			
		CommercialEntity = 7,
		DrugName= 8,		
		NdcDrugNameOnly= 9,
		NdcDrugName= 10,	
		Date= 11,			
		Time= 12,			
		Year= 13,
		Month= 14,			
		DateMDY= 15,		
		Digits= 16,			
		AlphaDigits= 17,	
		DTMF= 18,			
		Number= 19,						
		Custom=20   
	}

	enumTypeMap = {};
	enumTypeMap[SpokenAs.None] = 		 '';
	enumTypeMap[SpokenAs.FirstName] = 		 'First Name';
	enumTypeMap[SpokenAs.LastName] = 		 'Last Name';
	enumTypeMap[SpokenAs.FullName] = 		 'Full Name';
	enumTypeMap[SpokenAs.Phone] = 			 'Phone Number';
	enumTypeMap[SpokenAs.Address] = 		 'Address';
	enumTypeMap[SpokenAs.Text] = 			 'Text';
	enumTypeMap[SpokenAs.CommercialEntity] = 'Commercial Entity';
	enumTypeMap[SpokenAs.DrugName] = 		 'Drug Name';
	enumTypeMap[SpokenAs.NdcDrugNameOnly] =  'NDC Drug Name Only';
	enumTypeMap[SpokenAs.NdcDrugName] = 	 'NDC Drug Name';
	enumTypeMap[SpokenAs.Date] = 			 'Date';
	enumTypeMap[SpokenAs.Time] = 			 'Time';
	enumTypeMap[SpokenAs.Year] = 			 'Year';
	enumTypeMap[SpokenAs.Month] = 			 'Month';
	enumTypeMap[SpokenAs.DateMDY] = 		 'Date (MDY)';
	enumTypeMap[SpokenAs.Digits] = 			 'Digits';
	enumTypeMap[SpokenAs.AlphaDigits] = 	 'Alpha & Digits';
	enumTypeMap[SpokenAs.DTMF] = 			 'DTMF';
	enumTypeMap[SpokenAs.Number] = 			 'Number';
	enumTypeMap[SpokenAs.Custom] = 			 'Custom';
	Factories.EnumTypeMapsFactory.define(Declarations.ThemeName.Default, 'Eliza.Nova.Common.ApplicationContent.Objects.Definitions.SpokenAs', enumTypeMap);	

/**
	Eliza.Nova.Common.ApplicationContent.Objects.Definitions.SynthesisType
*/
	export enum SynthesisType
	{
		UNKNOWN = 0,
		Tone = 1,
		Silence = 2,
		DTMF = 3
	}

	enumTypeMap = {};
	enumTypeMap[SynthesisType.Tone] = 'Tone';
	enumTypeMap[SynthesisType.Silence] = 'Silence';
	enumTypeMap[SynthesisType.DTMF] = 'DTMF';
	
	Factories.EnumTypeMapsFactory.define(Declarations.ThemeName.Default, 'Eliza.Nova.Common.ApplicationContent.Objects.Definitions.SynthesisType', enumTypeMap);	

/**
	Eliza.Nova.Common.ApplicationContent.Objects.Definitions.DefinitionDataType
*/
	export enum DefinitionDataType
	{
		UNKNOWN = 0,
		String = 1,
		Number = 2,
		Date = 3,
		DefinitionList = 4,
		PromptBuilder = 5,
		Schedule = 6,
		Synthesized = 7
	}

	enumTypeMap = {};
	enumTypeMap[DefinitionDataType.String] = 'String';
	enumTypeMap[DefinitionDataType.Number] = 'Number';
	enumTypeMap[DefinitionDataType.Date] = 'Date';
	enumTypeMap[DefinitionDataType.DefinitionList] = 'DefinitionList';
	enumTypeMap[DefinitionDataType.PromptBuilder] = 'PromptBuilder';
	enumTypeMap[DefinitionDataType.Schedule] = 'Schedule';
	enumTypeMap[DefinitionDataType.Synthesized] = 'Synthesized';

	Factories.EnumTypeMapsFactory.define(Declarations.ThemeName.Default, 'Eliza.Nova.Common.ApplicationContent.Objects.Definitions.DefinitionDataType', enumTypeMap);	

/**
	Eliza.Nova.Common.ApplicationContent.Objects.Definitions.Formatting
*/
	export enum Formatting
	{
		UNKNOWN = 0,
		None = 1,
		ShortDate = 10,
		AbbreviatedDate = 11,
		LongDate = 12,
		AbbreviatedDayOfWeek = 13,
		FullDayOfWeek = 14,
		Year = 20,
		ShortMonth = 25,
		AbbreviatedMonth = 26,
		FullMonth = 27,
		DayOfMonth = 30,
		TimeOfDay12h = 35,
		TimeOfDay24h = 36,
		Number = 50,
		Scientific = 55,
		Currency = 60,
		Percent	 = 65,
		PhoneStyle1 = 100,
		PhoneStyle2 = 101
	}

	enumTypeMap = {};
	enumTypeMap[Formatting.None] =						 'None',
	enumTypeMap[Formatting.ShortDate] = 				 'Short Date',						
	enumTypeMap[Formatting.AbbreviatedDate] = 			 'Abbreviated Date',					
	enumTypeMap[Formatting.LongDate] = 					 'Long Date',						
	enumTypeMap[Formatting.AbbreviatedDayOfWeek] = 		 'Abbreviated day of week',			
	enumTypeMap[Formatting.FullDayOfWeek] = 			 'Full day of week',					
	enumTypeMap[Formatting.Year] = 						 'Year',								
	enumTypeMap[Formatting.ShortMonth] = 				 'Month as digits',					
	enumTypeMap[Formatting.AbbreviatedMonth] = 			 'Abbreviated month name',			
	enumTypeMap[Formatting.FullMonth] = 				 'Full month name',					
	enumTypeMap[Formatting.DayOfMonth] = 				 'Day of month',						
	enumTypeMap[Formatting.TimeOfDay12h] = 				 'Time of day',						
	enumTypeMap[Formatting.TimeOfDay24h] = 				 'Time of day 24 hour',				
	enumTypeMap[Formatting.Number] = 					 'Number',							
	enumTypeMap[Formatting.Scientific] = 				 'Scientific',							
	enumTypeMap[Formatting.Currency] = 					 'Currency',							
	enumTypeMap[Formatting.Percent] = 					 'Percent',													  
	enumTypeMap[Formatting.PhoneStyle1] = 				 'Phone Number ddd-ddd-dddd',		
	enumTypeMap[Formatting.PhoneStyle2] = 				 'Phone Number (ddd) ddd-dddd'		

	Factories.EnumTypeMapsFactory.define(Declarations.ThemeName.Default, 'Eliza.Nova.Common.ApplicationContent.Objects.Definitions.Formatting', enumTypeMap);	

/**
	Eliza.Nova.Common.ApplicationContent.Objects.Definitions.Presentation
*/
	export enum Presentation
	{
		UNKNOWN = 0,
		None = 1,
		UpperCase = 10,
		LowerCase = 11,
		CapitalCase = 12, 
		TitleCase = 13
	}

	enumTypeMap = {};
	enumTypeMap[Presentation.UNKNOWN] = "Unknown";
	enumTypeMap[Presentation.None] = "None";					
	enumTypeMap[Presentation.UpperCase] = "Upper Case";					
	enumTypeMap[Presentation.LowerCase] = "Lower Case";					
	enumTypeMap[Presentation.CapitalCase] = "Capitalize First Letter";		
	enumTypeMap[Presentation.TitleCase] = "Captialize First Letter of Each Word";		

	Factories.EnumTypeMapsFactory.define(Declarations.ThemeName.Default, 'Eliza.Nova.Common.ApplicationContent.Objects.Definitions.Presentation', enumTypeMap);	


/**
	Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents.ActionOperator
*/
	export enum ActionOperator
	{
		UNKNOWN = 0,
		To = 1,
		AppendWith = 2,
		PrependWith = 3
	}

	enumTypeMap = {};
	enumTypeMap[ActionOperator.To] = 'TO';
	enumTypeMap[ActionOperator.AppendWith] = 'APPEND WITH';
	enumTypeMap[ActionOperator.PrependWith] = 'PREPEND WITH';
	
	Factories.EnumTypeMapsFactory.define(Declarations.ThemeName.Default, 'Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents.ActionOperator', enumTypeMap);	

/**
	Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents.Coordinator
*/

	export enum CoordinatorEnum
	{
		NONE = 0,
		AND = 1,
		OR = 2,
		COUNT = 3,
	}
	enumTypeMap = {};
	enumTypeMap[CoordinatorEnum.NONE] = 'None';
	enumTypeMap[CoordinatorEnum.AND] = 'And';
	enumTypeMap[CoordinatorEnum.OR] = 'Or';
	enumTypeMap[CoordinatorEnum.COUNT] = 'Count';
	Factories.EnumTypeMapsFactory.define(Declarations.ThemeName.FriendlyNames, 'Eliza.Nova.Common.ApplicationContent.Objects.Definitions.Coordinator', enumTypeMap);	 

}
