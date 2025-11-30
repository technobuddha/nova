namespace Functions
{
	//#region Function
	interface IFunction
	{
		Operation:		string;
		Procedure:		string;
		Arguments?:		string[],
	}

	export class Function implements IFunction
	{
		constructor(fn: IFunction)
		{
			this.Operation		= _.defaultTo(fn && fn.Operation,		String.empty);
			this.Procedure		= _.defaultTo(fn && fn.Procedure,		null);
			this.Arguments		= _.clone(_.defaultTo(fn && fn.Arguments,	null));
		}

		public		Operation:			string;
		public		Procedure:			string;
		public		Arguments:			string[];

		public		spokenAs():			Definitions.SpokenAs
		{
			if(this.Operation in Functions.operations && this.Procedure in Functions.operations[this.Operation].procedures)
				return Functions.operations[this.Operation].procedures[this.Procedure].spokenAs;
			else
				return null;
		}

		public		evaluate(definition: Definitions.Definition, value: Value, language: string, definitions?: StringDictionary<Definitions.Definition>, profile?: StringDictionary<string>): [ Value, Definitions.SpokenAs ]
		{
			if(this.Operation in Functions.operations)
			{
				let operation	= Functions.operations[this.Operation];
				if(this.Procedure in operation.procedures)
				{
					var procedure	= operation.procedures[this.Procedure];
					return [ procedure.evaluate(value, this.Arguments, language, definitions, profile), procedure.spokenAs ];
				}
			}

			throw new Error(`Function ${this.Operation}/${this.Procedure} not found.`);
		}
	}
	//#endregion
	//#region Procedure
	export interface Argument
	{
		type:			'Integer' | 'Choice';
		before?:		string;
		after?:			string;
		min?:			number;
		max?:			number;
		choices?:		StringDictionary<string>;
	};

	interface ExecuteParameters
	{
		value:			Value;
		arguments?:		string[];
		definitions?:	StringDictionary<Definitions.Definition>;
		profile?:		StringDictionary<string>;
		language:		string
	}

	interface IProcedure
	{
		name:			string;
		legend:			string|(()=>string);
		input:			Definitions.DataType;
		output:			Definitions.DataType;
		spokenAs:		Definitions.SpokenAs;
		arguments?:		Argument[];
		speech:			boolean;
		sms:			boolean;
		email:			boolean;
	}

	interface IProcedureBag extends IProcedure
	{
		execute:		(value: ExecuteParameters) => Value;
	}

	export class Procedure implements IProcedure
	{
		constructor(procedure: IProcedureBag)
		{
			this.name			= _.defaultTo(procedure.name,		null);
			this.legend			= _.defaultTo(procedure.legend,		null);
			this.input			= _.defaultTo(procedure.input,		null);
			this.output			= _.defaultTo(procedure.output,		null);
			this.spokenAs		= Definitions.spokenAsXlate[_.defaultTo(procedure.spokenAs,	'Text')];
			this.arguments		= _.defaultTo(procedure.arguments,	null);
			this.execute		= _.defaultTo(procedure.execute,	$.noop);
			this.speech			= _.defaultTo(procedure.speech,		false);
			this.sms			= _.defaultTo(procedure.sms,		false);
			this.email			= _.defaultTo(procedure.email,		false);
		}

		public		name:				string;
		public		legend:				string|(()=>string);
		public		input:				Definitions.DataType;
		public		output:				Definitions.DataType;
		public		spokenAs:			Definitions.SpokenAs;
		public		arguments:			Argument[];
		public		speech:				boolean;
		public		sms:				boolean;
		public		email:				boolean;

		private		execute:			(p: ExecuteParameters) => Value;

		public resolveLegend(): string
		{
			return $.resolveOption(this.legend, this, '');
		}

		public		evaluate(value: Value, args: string[], language: string, definitions?: StringDictionary<Definitions.Definition>, profile?: StringDictionary<string>): Value
		{
			if(_.isNil(value.data))				throw new Error(`Procedure ${this.name} called with a null value.`);
			if(value.datatype !== this.input)	throw new Error(`Procedure ${this.name} called with a data type of ${value.datatype} instead of ${this.input}.`);

			return this.execute({ value: value, arguments: args, definitions: definitions, profile: profile, language: language });
		}
	}
	//#endregion
	//#region Operation
	interface OperationBag
	{
		name:			string;
		legend:			string;
		procedures:		Procedure[];
	}

	export class Operation
	{
		constructor(operation: OperationBag)
		{
			this.name		= operation.name;
			this.legend		= operation.legend;
			this.procedures	= _.keyBy(operation.procedures, (proc) => proc.name);
		}

		public		name:			string;
		public		legend:			string;
		public		procedures:		StringDictionary<Procedure>;

		public		get speech():	boolean
		{
			return _.some(_.values(this.procedures), (a) => a.speech);
		}

		public		get sms():		boolean
		{
			return _.some(_.values(this.procedures), (a) => a.sms);
		}

		public		get email():	boolean
		{
			return _.some(_.values(this.procedures), (a) => a.email);
		}
		public		canInput(type: Definitions.DataType): boolean
		{
			return _.some(_.values(this.procedures), (a) => a.input === type);
		}

		public		canOutput(type: Definitions.DataType): boolean
		{
			return _.some(_.values(this.procedures), (a) => a.output === type);
		}

		//#region availableProcedures
		public		availableProcedures(incoming: Definitions.DataType, application: Applications.Application): StringDictionary<string>
		{
			let isSpeech	= application instanceof Applications.SpeechApplication;
			let isSMS		= application instanceof Applications.SmsApplication;
			let isEMail		= application instanceof Applications.EmailApplication;

			return _.fromPairs
			(	_.map
				(	_.sortBy
					(	_.filter
						(	this.procedures,
							(proc) => ((isSpeech && proc.speech) || isSMS && proc.sms || (isEMail && proc.email)) && proc.input === incoming
						),
						(proc) => proc.resolveLegend()
					),
					(proc) => [ proc.name , proc.resolveLegend() ]
				)
			);
		}
		//#endregion
	}
	//#endregion
	//#region Value
	export class Value
	{
		constructor(data: any, datatype: Definitions.DataType)
		{
			this.data			= data;
			this.datatype		= datatype;
			this.coordinator	= null;
		}

		public		data:					any;
		public		datatype:				Definitions.DataType;
		public		coordinator:			Definitions.Coordinator;

		public		coordinate(coordinator: Definitions.Coordinator, definitions: StringDictionary<Definitions.Definition>, language: string, profile?: StringDictionary<string>): Value
		{
			if(coordinator === 'Count')
			{
				let count	= 0;

				_.each
				(	this.data as string[],
					function(definitionName)
					{
						if(Definitions.resolve({ name: definitionName, profile: profile, definitions: definitions, language: language }).defined)
							count++;
					}
				)
				this.data		= count;
				this.datatype	= 'Number';
			}
			else
				this.coordinator	= coordinator;

			return this;
		}
	}
	//#endregion
	//#region IFunctionContainer
	export interface IFunctionContainer
	{
		Definition:				string;
		Functions:				Functions.Function[];
		SpokenAs?:				Definitions.SpokenAs;
		SpokenAsCustomPath?:	string;
	}
	//#endregion
	//#region
	export const coordinator:		StringDictionary<string>	= _.fromPairs(_.filter(_.toPairs(Definitions.coordinatorLegend), (c) => c[0] !== 'Count'));
	export const spokenAs:			StringDictionary<string>	= _.fromPairs(_.sortBy(_.toPairs(Definitions.spokenAsChoices), (s) => s[1].toLowerCase()));
	//#endregion
	//#region availableOperations
	export function availableOperations(incoming: Definitions.DataType, application: Applications.Application): StringDictionary<string>
	{
		let isSpeech	= application instanceof Applications.SpeechApplication;
		let isSMS		= application instanceof Applications.SmsApplication;
		let isEmail		= application instanceof Applications.EmailApplication;

		return _.fromPairs
		(	_.map
			(	_.sortBy
				(	_.filter
					(	Functions.operations,
						(op) => ((isSpeech && op.speech) || (isSMS && op.sms) || (isEmail && op.email)) && op.canInput(incoming)
					),
					(f) => f.legend
				),
				(f) => [ f.name, f.legend ]
			)
		);
	}
	//#endregion

	/**
	 * Creates an array of functions, creating new function instances from the data.
	 * Used for resolving json into an array of Functions.Function instances.
	 * @param source
	 */
	export function arrayToFunctions(source: Array<IFunction>)
	{
		if (source)
			return _.map(_.filter(source, (f) => !Object.isNullUndefinedOrWhitespace(f.Operation)), (f) => new Functions.Function(f));
		return null;
	}
}
