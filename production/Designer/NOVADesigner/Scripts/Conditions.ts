namespace Conditions
{
	//#region type ConditionOperator
	export type	ConditionOperator	= 'IS'
									| 'ISNOT'
									| 'GREATERTHAN'
									| 'LESSTHAN'
									| 'GREATERTHANOREQUALTO'
									| 'LESSTHANOREQUALTO'
									| 'EMPTY'
									| 'NOTEMPTY'
									| 'ISOPEN'
									| 'ISCLOSED'
									| 'DATEON'
									| 'DATEAFTER'
									| 'DATEBEFORE'
									| 'DATEONORAFTER'
									| 'DATEONORBEFORE'
									| 'DATENOTON'
									| 'DATEINTERVALIS'
									| 'DATEINTERVALISATLEAST'
									| 'DATEINTERVALISWITHIN';


	//#endregion
	//#region type ConditionConjunction
	type	ConditionConjunction	= 'AND'
									| 'OR';
	//#endregion

	//#region type ConditionDateElements
	export type	ConditionDateElements		= 'UNKNOWN'
									| 'DATE'
									| 'MONTHDAY'
									| 'MONTHYEAR'
									| 'MONTH'
									| 'DAYOFWEEK'
									| 'DAYINMONTH';
	//#endregion
	//#region type ConditionIntervalDateElements
	export type	ConditionIntervalDateElements		= 'UNKNOWN'
									| 'DATE'
									| 'DATEWITHOUTYEAR';
	//#endregion

	//#region type ConditionDateValueSource
	export type	ConditionDateValueSource	= 'DEFINITION'
											| 'TEXT';
	//#endregion
	//#region type ConditionDateRelationOperator
	export type	ConditionDateRelationOperator	= 'UNKNOWN'
											| 'BEFORE'
											| 'AFTER'
											| 'BEFOREORAFTER';
	//#endregion

	//#region class Condition
	export abstract class	Condition implements Definitions.DefinitionNameHost
	{
		constructor(object?: any)
		{
		}

		public		$type:						string;

		//#region serialize
		public		serialize():				Condition
		{
/* Was this, but 'this' includes a child list of conditions in group whose array gets clobberred in two rounds
			return $.extend( { $type: this.$type }, this ) as Condition;
*/
			return {$type: this.$type} as Condition;
		}
		//#endregion
		//#region validate
		/**
		 * Evaluates the content for the first error and returns its error message.
		 * If no errors are found, it returns null to indicate validity.
		 * @param application
		 */
		public		validate(application: Applications.Application): string
		{
			return null;
		}
		//#endregion
		//#region renameDefinition
		/**
		 * Renames any definition names that it contains which match originalName.
		 * @param originalName
		 * @param newName
		 * @returns when true, a definition was changed.
		 */
		public			renameDefinition(originalName: string, newName: string): boolean
		{
			return false;
		}
		//#endregion
		//#region scanDefinitions
		public			scanDefinitions(): Array<string>
		{
			return [];
		}
		//#endregion
		//#region translate
		public abstract	translate(lang: string, application: Applications.Application);
		//#endregion
		//#region asFormatted
		/**
		 * Returns HTML that represents the entire content of the condition, based on how it is setup.
		 * Includes span tags around each property value that identify the property value in name=property fashion.
		 * Includes span tags around any static text with an identifier of class=text.
		 * @param keyword - If supplied, it becomes the first element. It should be "IF", "WHEN", "ELSE IF", etc.
		 * If null, that element is not added.
		 */
		public abstract	asFormatted(keyword: string): string;

		/**
		 * Utility for asFormatted that prepares the HTML around the keyword or '' if not supplied.
		 * @param keyword
		 */
		protected		keywordAsFormatted(keyword: string): string
		{
			return keyword ? `<span class="keyword">${keyword}</span>&nbsp;` : '';
		}
		//#endregion
	}
	//#endregion
	//#region class ConditionExpression
	export class	ConditionExpression		extends Condition
	{
		constructor(object?: any)
		{
			super(object);

			this.$type					= ConditionExpression.$type;
			this.ConditionVariable		= _.defaultTo(object && object.ConditionVariable,	null);
			this.ConditionOperator		= _.defaultTo(object && object.ConditionOperator,	null);
			this.ConditionValues		= _.defaultTo(object && object.ConditionValues,		[]);

			if(this.ConditionOperator === 'UNKNOWN')	this.ConditionOperator	= null;
		}

		public		ConditionVariable:			string;
		public		ConditionOperator:			ConditionOperator;
		public		ConditionValues:			Array<string>;

		//#region serialize
		public		serialize():				ConditionExpression
		{
			let serial	= super.serialize() as ConditionExpression;
			serial.ConditionVariable = this.ConditionVariable;
			serial.ConditionOperator = this.ConditionOperator;
			if (this.ConditionValues)
			{
				serial.ConditionValues = [];
				_.each(this.ConditionValues, (item) => serial.ConditionValues.push(item));
			}

			if(serial.ConditionOperator === null)	serial.ConditionOperator	= <ConditionOperator>'UNKNOWN';
			return serial;
		}
		//#endregion
		//#region validate
		/**
		 * Evaluates the content for the first error and returns its error message.
		 * If no errors are found, it returns null to indicate validity.
		 * @param application
		 */
		public		validate(application: Applications.Application): string
		{
			let message = Definitions.validate(this.ConditionVariable, application, true);
			if (message)
				return message;
			message = this.validateOperator(application);
			if (message)
				return message;

			let limit = this.valuesLimit(application);
			if ((!this.ConditionValues || this.ConditionValues.length === 0) && (limit > 0))
				return 'Must have at least one Value.';
			if (this.ConditionValues.length > limit)
				return `Number of Values exceeds the limit of ${limit}.`;

			for (let i = 0; i < this.ConditionValues.length; i++)
			{
				message = this.validateValue(this.ConditionValues[i], i, application);
				if (message)
					return message;
			}

			return null;
		}
		protected	validateOperator(application: Applications.Application): string
		{
			switch(this.ConditionOperator)
			{
				case 'IS':
				case 'ISNOT':
				case 'GREATERTHAN':
				case 'LESSTHAN':
				case 'GREATERTHANOREQUALTO':
				case 'LESSTHANOREQUALTO':
				case 'EMPTY':
				case 'NOTEMPTY':
				case 'ISOPEN':
				case 'ISCLOSED':
					break;
				default:
					return `Invalid operator ${this.ConditionOperator}.`;

			}
			return null;
		}
		public		valuesLimit(application: Applications.Application): number
		{
			switch (this.ConditionOperator)
			{
				case 'IS':
					let definition = this.ConditionVariable ? application.Definitions[this.ConditionVariable.toLowerCase()] : null;
					if (definition && definition instanceof Definitions.Variable)
						return Math.max(definition.ValueOptions.length, 1);
					return Infinity;

				case 'EMPTY':
				case 'NOTEMPTY':
				case 'ISOPEN':
				case 'ISCLOSED':
					return 0;
				default:
					return 1;
			}
		}

		protected	validateValue(value: string, valueIndex: number, application: Applications.Application): string
		{
			if (Object.isNullUndefinedOrEmpty(value))
				return 'A Condition value cannot be empty.';
			return null;
		}
		//#endregion
		//#region renameDefinition
		/**
		 * Renames any definition names that it contains which match originalName.
		 * @param originalName
		 * @param newName
		 * @returns when true, a definition was changed.
		 */
		public	renameDefinition(originalName: string, newName: string): boolean
		{
			if (this.ConditionVariable === originalName)
			{
				this.ConditionVariable = newName;
				return true;
			}
			return false;
		}
		//#endregion
		//#region scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			return [ this.ConditionVariable.toLowerCase() ];
		}
		//#endregion
		//#region override(Condition) translate
		public		translate(lang: string, application: Applications.Application): void
		{
			this.ConditionVariable	= translateQuestion(this.ConditionVariable, lang, application);
		}
		//#endregion

		static		$type:						string			= 'ConditionExpression';

		//#region asFormatted
		/**
		 * Returns HTML that represents the entire content of the condition, based on how it is setup.
		 * Includes span tags around each property value that identify the property value in name=property fashion.
		 * Includes span tags around any static text with an identifier of class=text.
		 * @param keyword - If supplied, it becomes the first element. It should be "IF", "WHEN", "ELSE IF", etc.
		 * If null, that element is not added.
		 */
		public asFormatted(keyword: string): string
		{
			return this.keywordAsFormatted(keyword) +
				`<span name="ConditionVariable">${this.ConditionVariable}</span> ` +
				`<span name="ConditionOperator">${_.defaultTo(Conditions.ConditionExpressionUtilities.defaultConditionOperators[this.ConditionOperator], 'IS')}</span> ` +
				`<span name="ConditionValues">${this.ConditionValues.join(' <span class="text">OR</span> ')}</span>`;

		}
		//#endregion

	}

	//#endregion
	//#region class ConditionGroup
	export class	ConditionGroup			extends Condition
	{
		constructor(object?: any)
		{
			super(object);

			this.$type					= ConditionGroup.$type;
			this.ConditionConjunction	= _.defaultTo(object && object.ConditionConjunction,	<ConditionConjunction>'AND');
			this.Conditions				= _.defaultTo(object && object.Conditions,				new Array<Condition>());

			this.Conditions				= _.map(this.Conditions, (condition) => deserialize(condition));
		}

		public		ConditionConjunction:		ConditionConjunction;
		public		Conditions:					Array<Condition>;

		//#region override(Condition) serialize
		public		serialize():				ConditionGroup
		{
			let serial	= super.serialize() as ConditionGroup;
			serial.ConditionConjunction = this.ConditionConjunction;
			serial.Conditions = [];
			_.each(this.Conditions, (condition, index) => serial.Conditions[index] = condition.serialize());

			if(serial.ConditionConjunction === null)	serial.ConditionConjunction	= <ConditionConjunction>'UNKNOWN';
			return serial;
		}
		//#endregion

		//#region validate
		/**
		 * Evaluates the content for the first error and returns its error message.
		 * If no errors are found, it returns null to indicate validity.
		 * @param application
		 */
		public		validate(application: Applications.Application): string
		{
			switch (this.ConditionConjunction)
			{
				case 'AND':
				case 'OR':
					break;
				default:
					return 'Conjunction is incorrectly assigned.';
			}
			if (this.Conditions)
				for (let i = 0; i < this.Conditions.length; i++)
				{
					let message = this.Conditions[i].validate(application);
					if (message)
						return message;
				}

			return null;
		}
		//#endregion
		//#region renameDefinition
		/**
		 * Renames any definition names that it contains which match originalName.
		 * @param originalName
		 * @param newName
		 * @returns when true, a definition was changed.
		 */
		public	renameDefinition(originalName: string, newName: string): boolean
		{
			let changed = false;
			if (this.Conditions)
				for (let i = 0; i < this.Conditions.length; i++)
				{
					if (this.Conditions[i].renameDefinition(originalName, newName))
						changed = true;
				}
			return changed;
		}
		//#endregion

		//#region scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			return _.uniq(_.flatten(_.map(this.Conditions, (c) => c.scanDefinitions())));
		}
		//#endregion

		static		$type:						string			= 'ConditionGroup';

		//#region asFormatted
		/**
		 * Returns HTML that represents the entire content of the condition, based on how it is setup.
		 * Includes span tags around each property value that identify the property value in name=property fashion.
		 * Includes span tags around any static text with an identifier of class=text.
		 * @param keyword - If supplied, it becomes the first element. It should be "IF", "WHEN", "ELSE IF", etc.
		 * If null, that element is not added.
		 */
		public asFormatted(keyword: string): string
		{
			let html = '<span>' + this.keywordAsFormatted(keyword) +
				`<span name="ConditionConjunction">${this.ConditionConjunction === 'OR' ? 'Any' : 'All'}</span> <span class="text">of the following conditions:</span>`;
			if (this.Conditions && this.Conditions.length)
			{
				html += '<ul name="Conditions">';
				for (let i = 0; i < this.Conditions.length; i++)
					html += '<li>' + this.Conditions[i].asFormatted('IF') + '</li>';
				html += '</ul>';
			}
			html += '</span>';
			return html;
		}
		//#endregion
		//#region override(Condition) translate
		public		translate(lang: string, application: Applications.Application): void
		{
			_.each(this.Conditions, (c) => c.translate(lang, application));
		}
		//#endregion


	}
	//#endregion

	//#region class ConditionDateExpression
	export class	ConditionDateExpression		extends ConditionExpression
	{
		constructor(object?: any)
		{
			super(object);

			this.$type				= ConditionDateExpression.$type;
			this.DateElements		= _.defaultTo(object && object.DateElements,	null);
			this.ValueSource		= <ConditionDateValueSource>_.defaultTo(object && object.ValueSource,	'DEFINITION');

			if(this.DateElements === 'UNKNOWN')	this.DateElements	= null;
		}

		public		DateElements:			ConditionDateElements;

		public		ValueSource:			ConditionDateValueSource;

		//#region serialize
		public		serialize():				ConditionDateExpression
		{
			let serial	= super.serialize() as ConditionDateExpression;
			serial.DateElements = this.DateElements;
			serial.ValueSource = this.ValueSource;
			if(serial.DateElements === null)	serial.DateElements	= <ConditionDateElements>'UNKNOWN';
			if(serial.ValueSource === null)		serial.ValueSource	= <ConditionDateValueSource>'DEFINITION';
			return serial;
		}
		//#endregion

		static		$type:						string			= 'ConditionDateExpression';

		//#region validate
		/**
		 * Evaluates the content for the first error and returns its error message.
		 * If no errors are found, it returns null to indicate validity.
		 * @param application
		 */
		public		validate(application: Applications.Application): string
		{
			let message = super.validate(application);
			if (message)
				return message;
			switch (this.DateElements)
			{
				case 'DATE':
				case 'MONTHDAY':
				case 'MONTHYEAR':
				case 'MONTH':
				case 'DAYOFWEEK':
				case 'DAYINMONTH':
					break;
				default:
					return 'Date Elements field is incorrectly assigned.';
			}

			switch (this.ValueSource)
			{
				case 'DEFINITION':
				case 'TEXT':
					break;
				default:
					return 'Value Source field is incorrectly assigned.';
			}

			return null;
		}
		protected	validateOperator(application: Applications.Application): string
		{
			switch (this.ConditionOperator)
			{
				case 'DATEON':
				case 'DATEAFTER':
				case 'DATEBEFORE':
				case 'DATEONORAFTER':
				case 'DATEONORBEFORE':
				case 'DATENOTON':
					return null;
				default:
					return `Invalid operator ${this.ConditionOperator}.`;
			}
		}
		public		valuesLimit(application: Applications.Application): number
		{
			switch (this.ConditionOperator)
			{
				case 'DATEON':
					switch (this.DateElements)
					{
						case 'DATE':
						case 'MONTHDAY':
						case 'MONTHYEAR':
						case 'DAYINMONTH':
							return Infinity;
						case 'MONTH':
							return 12;
						case 'DAYOFWEEK':
							return 7;
						default:
							return Infinity;
					}

				default:
					return super.valuesLimit(application);
			}
		}

		protected	validateValue(value: string, valueIndex: number, application: Applications.Application): string
		{
			let message = super.validateValue(value, valueIndex, application);
			if (message)
				return message;
			if (this.ValueSource === 'DEFINITION')
				return Definitions.validate(value, application, false);

			return null;
		}

		//#endregion
		//#region renameDefinition
		/**
		 * Renames any definition names that it contains which match originalName.
		 * @param originalName
		 * @param newName
		 * @returns when true, a definition was changed.
		 */
		public	renameDefinition(originalName: string, newName: string): boolean
		{
			let changed = super.renameDefinition(originalName, newName);
			if (this.ValueSource === 'DEFINITION')
				for (let i = 0; i < this.ConditionValues.length; i++)
				{
					if (this.ConditionValues[i] === originalName)
					{
						this.ConditionValues[i] = newName;
						changed = true;
					}
				}
			return changed;
		}
		//#endregion

		//#region scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			let defs = super.scanDefinitions();
			if (this.ValueSource === 'DEFINITION')
				for (let i = 0; i < this.ConditionValues.length; i++)
					defs.push(this.ConditionValues[i].toLowerCase());
			return defs;
		}
		//#endregion

		//#region asFormatted
		/**
		 * Returns HTML that represents the entire content of the condition, based on how it is setup.
		 * Includes span tags around each property value that identify the property value in name=property fashion.
		 * Includes span tags around any static text with an identifier of class=text.
		 * @param keyword - If supplied, it becomes the first element. It should be "IF", "WHEN", "ELSE IF", etc.
		 * If null, that element is not added.
		 */
		public asFormatted(keyword: string): string
		{
			return this.keywordAsFormatted(keyword) +
				`<span name="ConditionVariable">${this.ConditionVariable}</span> ` +
// built into DateElement names				'<span class="text">using</span> ' +
				`<span name="DateElements">${_.defaultTo(Conditions.ConditionExpressionUtilities.defaultConditionDateElements[this.DateElements], 'DATE')}</span> ` +
				`<span name="ConditionOperator">${_.defaultTo(Conditions.ConditionExpressionUtilities.dateConditionOperators[this.ConditionOperator], 'DATEON')}</span> ` +
				`<span name="ConditionValues">${this.ConditionValues.join(' <span class="text">OR</span> ')}</span>`;
		}
		//#endregion


	}
//#endregion

	//#region class ConditionDateIntervalExpression
	export class	ConditionDateIntervalExpression		extends ConditionExpression
	{
		constructor(object?: any)
		{
			super(object);

			this.$type				= ConditionDateIntervalExpression.$type;
			this.NumberOfDays		= _.defaultTo(object && object.NumberOfDays,	null);
			this.RelationOperator	= <ConditionDateRelationOperator>_.defaultTo(object && object.RelationOperator,	'UNKNOWN');
			this.DateElements		= <ConditionIntervalDateElements>_.defaultTo(object && object.DateElements,	'DATE');

		}

		public		RelationOperator:		ConditionDateRelationOperator;

		public		NumberOfDays:			number;

		public		DateElements:			ConditionIntervalDateElements;

		//#region serialize
		public		serialize():				ConditionDateIntervalExpression
		{
			let serial	= super.serialize() as ConditionDateIntervalExpression;
			serial.NumberOfDays = this.NumberOfDays;
			serial.RelationOperator = this.RelationOperator;
			serial.DateElements = this.DateElements;
			if(serial.RelationOperator === null)		serial.RelationOperator	= <ConditionDateRelationOperator>'UNKNOWN';
			if(serial.DateElements === null)		serial.DateElements	= <ConditionIntervalDateElements>'UNKNOWN';
			return serial;
		}
		//#endregion

		static		$type:						string			= 'ConditionDateIntervalExpression';

		//#region validate
		/**
		 * Evaluates the content for the first error and returns its error message.
		 * If no errors are found, it returns null to indicate validity.
		 * @param application
		 */
		public		validate(application: Applications.Application): string
		{
			let message = super.validate(application);
			if (message)
				return message;
			switch (this.DateElements)
			{
				case 'DATE':
				case 'DATEWITHOUTYEAR':
					break;
				default:
					return 'Date Elements field is incorrectly assigned.';
			}

			switch (this.RelationOperator)
			{
				case 'BEFORE':
				case 'AFTER':
				case 'BEFOREORAFTER':
					break;
				default:
					return 'Relation Operator field is incorrect assigned.';
			}

			if (Object.isNullUndefinedOrEmpty(this.NumberOfDays))
				return 'Number of days must be assigned.';
			if (this.NumberOfDays < 1)
				return 'Number of days must be 1 or higher.';

			return null;
		}
		protected	validateOperator(application: Applications.Application): string
		{
			switch (this.ConditionOperator)
			{
				case 'DATEINTERVALIS':
				case 'DATEINTERVALISATLEAST':
				case 'DATEINTERVALISWITHIN':
					return null;
				default:
					return `Invalid operator ${this.ConditionOperator}.`;
			}
		}

		public		valuesLimit(application: Applications.Application): number
		{
			return 1;
		}

		//#endregion


		//#region scanDefinitions
		public		scanDefinitions(): Array<string>
		{
			let defs = super.scanDefinitions();
			for (let i = 0; i < this.ConditionValues.length; i++)
				defs.push(this.ConditionValues[i].toLowerCase());
			return defs;
		}
		//#endregion
		//#region asFormatted
		/**
		 * Returns HTML that represents the entire content of the condition, based on how it is setup.
		 * Includes span tags around each property value that identify the property value in name=property fashion.
		 * Includes span tags around any static text with an identifier of class=text.
		 * @param keyword - If supplied, it becomes the first element. It should be "IF", "WHEN", "ELSE IF", etc.
		 * If null, that element is not added.
		 */
		public asFormatted(keyword: string): string
		{
			return this.keywordAsFormatted(keyword) +
				`<span name="ConditionVariable">${this.ConditionVariable}</span> ` +
// built into date element names				'<span class="text">using</span> ' +
				`<span name="DateElements">${_.defaultTo(Conditions.ConditionExpressionUtilities.defaultConditionIntervalDateElements[this.DateElements], 'DATE')}</span> ` +
				`<span name="ConditionOperator">${_.defaultTo(Conditions.ConditionExpressionUtilities.dateIntervalConditionOperators[this.ConditionOperator], 'IS')}</span> ` +
				`<span name="NumberOfDays">${this.NumberOfDays}</span> ` +
				'<span class="text">days</span> ' +
				`<span name="RelationOperator">${_.defaultTo(Conditions.ConditionExpressionUtilities.dateIntervalConditionRelationOperators[this.RelationOperator], 'BEFORE')}</span> ` +
				`<span name="ConditionValues">${this.ConditionValues.join(' <span class="text">OR</span> ')}</span>`;
		}
		//#endregion


	}
//#endregion
	//#region deserialize
	export function deserialize(object: any): Condition
	{
		if(object)
		{
			if(object instanceof Condition)
				return object;
			else
			{
				switch(object.$type)
				{
					case ConditionExpression.$type:		return new ConditionExpression(object);
					case ConditionGroup.$type:			return new ConditionGroup(object);
					case ConditionDateExpression.$type:	return new ConditionDateExpression(object);
					case ConditionDateIntervalExpression.$type:	return new ConditionDateIntervalExpression(object);
					default:							throw new Error(`Unknown Condition $type: "${object.$type}"`);
				}
			}
		}
		else
			return null;
	}
	//#endregion

//#region ConditionExpressionUtilities
	export class ConditionExpressionUtilities
	{
		/**
		 * Returns the maximum number of values allowed.
		 * @param operator
		 * @returns 0 when none allowed.
		 */
		public static operatorToValuesLimit(definition: Definitions.Definition,
			operator: Conditions.ConditionOperator,
			dateElements?: Conditions.ConditionDateElements|Conditions.ConditionIntervalDateElements): number
		{
			switch (operator)
			{
				case 'IS':
					if (definition && definition instanceof Definitions.Variable)
						return Math.max(definition.ValueOptions.length, 1);
					return Infinity;

				case 'DATEON':
					switch (dateElements)
					{
						case 'DATE':
						case 'MONTHDAY':
						case 'MONTHYEAR':
						case 'DAYINMONTH':
							return Infinity;
						case 'MONTH':
							return 12;
						case 'DAYOFWEEK':
							return 7;
					}
				case 'EMPTY':
				case 'NOTEMPTY':
				case 'ISOPEN':
				case 'ISCLOSED':
					return 0;
				default:
					return 1;
			}
		}

		public static defaultConditionOperators: StringDictionary<string>	=
		{
			'IS':					'IS',
			'ISNOT':				'IS NOT',
			'GREATERTHAN':			'GREATER THAN',
			'LESSTHAN':				'LESS THAN',
			'GREATERTHANOREQUALTO':	'EQUAL TO OR GREATER THAN',
			'LESSTHANOREQUALTO':	'EQUAL TO OR LESS THAN',
			'EMPTY':				'IS EMPTY',
			'NOTEMPTY':				'IS NOT EMPTY',
		};

		public static dateConditionOperators: StringDictionary<string>	=
		{
			'DATEON':			'ON',
			'DATEAFTER':		'AFTER',
			'DATEBEFORE':		'BEFORE',
			'DATEONORAFTER':	'ON OR AFTER',
			'DATEONORBEFORE':	'ON OR BEFORE',
			'DATENOTON':		'NOT ON',
		};

		public static dateIntervalConditionOperators: StringDictionary<string>	=
		{
			'DATEINTERVALIS':			'IS',
			'DATEINTERVALISATLEAST':	'IS AT LEAST',
			'DATEINTERVALISWITHIN':		'IS WITHIN',
		};

		public static dateIntervalWithoutYearsConditionOperators: StringDictionary<string>	=
		{
			'DATEINTERVALIS':			'IS',
			'DATEINTERVALISWITHIN':		'IS WITHIN',
		};

		public static defaultConditionDateElements: StringDictionary<string>	=
		{
			'DATE':					'USING DATE (MDY)',
			'MONTHDAY':				'USING MONTH AND DAY',
			'MONTHYEAR':			'USING MONTH AND YEAR',
			'MONTH':				'USING MONTH',
			'DAYOFWEEK':			'USING DAY OF WEEK',
			'DAYINMONTH':			'USING DAY IN MONTH'
		};
		public static defaultConditionIntervalDateElements: StringDictionary<string>	=
		{
			'DATE':					'USING DATE (MDY)',
			'DATEWITHOUTYEAR':		'USING DATE WITHOUT YEAR',
		};

		public static dateIntervalConditionRelationOperators: StringDictionary<string>	=
		{
			'BEFORE':	'BEFORE',
			'AFTER':	'AFTER',
			'BEFOREORAFTER':	'BEFORE OR AFTER',
		};

		/**
		 * Maps internal values to user values for condition values of dates by Month
		 */
		public static _monthNameValueMap: StringDictionary<string> =
		{
			'1': 'JANUARY',
			'2': 'FEBRUARY',
			'3': 'MARCH',
			'4': 'APRIL',
			'5': 'MAY',
			'6': 'JUNE',
			'7': 'JULY',
			'8': 'AUGUST',
			'9': 'SEPTEMBER',
			'10': 'OCTOBER',
			'11': 'NOVEMBER',
			'12': 'DECEMBER'
		};

		/**
		 * Maps internal values to user values for condition values of dates by day of week
		 */
		public static _dayOfWeekNameValueMap: StringDictionary<string> =
		{
			'1': 'SUNDAY',
			'2': 'MONDAY',
			'3': 'TUESDAY',
			'4': 'WEDNESDAY',
			'5': 'THURSDAY',
			'6': 'FRIDAY',
			'7': 'SATURDAY',
		};

		/**
		 * Maps internal values to user values for condition values of dates by day in month
		 */
		public static _dayInMonthNameValueMap: StringDictionary<string> =
		{
			'1': '1',
			'2': '2',
			'3': '3',
			'4': '4',
			'5': '5',
			'6': '6',
			'7': '7',
			'8': '8',
			'9': '9',
			'10': '10',
			'11': '11',
			'12': '12',
			'13': '13',
			'14': '14',
			'15': '15',
			'16': '16',
			'17': '17',
			'18': '18',
			'19': '19',
			'20': '20',
			'21': '21',
			'22': '22',
			'23': '23',
			'24': '24',
			'25': '25',
			'26': '26',
			'27': '27',
			'28': '28',
			'29': '29',
			'30': '30',
			'31': '31',
			//'-1': 'LAST',
			//'-2': '2ND TO LAST',
			//'-3': '3RD TO LAST',
			//'-4': '4TH TO LAST',
			//'-5': '5TH TO LAST',
			//'-6': '6TH TO LAST',
			//'-7': '7TH TO LAST',
		};

		/**
		 * Returns dictionary that maps the internal value of an operator's values to the name
		   shown to the user.
		 * @param operator
		 * @param definitions - If supplied, DATE operations will supply a list of definitions. If not supplied, they determine
		   another list, such as month names or day of week names.
		 * @returns null when the operator does not support a map.
		 */
		public static operatorToNameMap(definition: Definitions.Definition,
			operator: Conditions.ConditionOperator,
			dateElements?: Conditions.ConditionDateElements|Conditions.ConditionIntervalDateElements,
			definitions? : StringDictionary<Definitions.Definition>): StringDictionary<string>
		{
			switch (operator)
			{
				case 'DATEON':
				case 'DATEAFTER':
				case 'DATEBEFORE':
				case 'DATEONORAFTER':
				case 'DATEONORBEFORE':
				case 'DATENOTON':
					if (definitions)
					{
						let filtered = definitions; // Definitions.filterForDates(definitions);

						return _.keyBy(_.sortBy(_.map(filtered, (d) => d.Name)));
					}
					switch (dateElements)
					{
						case 'MONTH':
							return ConditionExpressionUtilities._monthNameValueMap;
						case 'DAYOFWEEK':
							return ConditionExpressionUtilities._dayOfWeekNameValueMap;
						case 'DAYINMONTH':
							return ConditionExpressionUtilities._dayInMonthNameValueMap;
					}
					return null;

				case 'EMPTY':
				case 'NOTEMPTY':
				case 'ISOPEN':
				case 'ISCLOSED':
					return null;

				case 'DATEINTERVALIS':
				case 'DATEINTERVALISATLEAST':
				case 'DATEINTERVALISWITHIN':
					return _.keyBy(_.sortBy(_.map(definitions, (d) => d.Name)));

				default:
					if (definition && definition instanceof Definitions.Variable)
					{
						let definitionValues: StringDictionary<string>	= {};
						$.each
						(	definition.ValueOptions,
							function(i, valueOption)
							{
								definitionValues[valueOption] = valueOption;
							}
						);
						return definitionValues;
					}

					return null;
			}
		}

		/**
		 * Returns a Regexp pattern to apply to the textboxes
		 * @param operator
		 * @param definitions - If supplied, DATE operations will validate against the list of definitions. If not supplied,
		   validation regexp patterns can be returned here.
		 * @returns null when the operator does not support a map.
		 */
		public static operatorToValidationPattern(operator: Conditions.ConditionOperator,
			dateElements?: Conditions.ConditionDateElements|Conditions.ConditionIntervalDateElements,
			definitions? : StringDictionary<Definitions.Definition>): string
		{
			switch (operator)
			{
				case 'DATEON':
				case 'DATEAFTER':
				case 'DATEBEFORE':
				case 'DATEONORAFTER':
				case 'DATEONORBEFORE':
				case 'DATENOTON':
					if (!definitions)
						switch (dateElements)
						{
							case 'DATE':
								return '^\\d{1,2}\\/\\d{1,2}\\/\\d{4}$';	// MM/dd/yyyy
							case 'MONTHDAY':
								return '^\\d{1,2}\\/\\d{1,2}$';	//MM/dd
							case 'MONTHYEAR':
								return '^\\d{1,2}\\/\\d{4}$';	// MM/yyyy.

						}
					return null;
				default:
					return null;
			}
		}

		/**
		 * Converts any ConditionValues that differ between internal and user displayed values
		   from internal to user displayed.
		 * @param operator
		 * @param values
		 * @returns The original values or the converted values where applicable.
		 */
		public static internalToUserValue(definition: Definitions.Definition, operator: ConditionOperator, values: Array<string>,
			dateElements?: Conditions.ConditionDateElements, definitions? : StringDictionary<Definitions.Definition>): Array<string>
		{
			let map = ConditionExpressionUtilities.operatorToNameMap(definition, operator, dateElements, definitions);
			if (map)
			{
				let newValues = [];
				for (let i = 0; i < values.length; i++)
				{
					if (map[values[i]] !== undefined)
						newValues.push(values[i]);
					else
						newValues.push(i.toString());
				}
				return newValues;
			}
			return values;

		}

		/**
		 * Performs any additional validation needed to the values based on the operator.
		   In particular, the textbox may have date values that if converted to a date, would
		   fail conversion.
		 * @param operator
		 * @param values
		 * @returns If no errors, return null. Otherwise, return an error message.
		 */
		public static validate(operator: ConditionOperator, values: Array<string>,
			dateElements?: Conditions.ConditionDateElements|Conditions.ConditionIntervalDateElements,
			definitions? : StringDictionary<Definitions.Definition>): string
		{
			switch (operator)
			{
				case 'DATEON':
				case 'DATEAFTER':
				case 'DATEBEFORE':
				case 'DATEONORAFTER':
				case 'DATEONORBEFORE':
				case 'DATENOTON':
					if (!definitions)
						switch (dateElements)
						{
							case 'DATE':	// intended for textbox, not picklist of definitions
								for (let i = 0; i < values.length; i++)
								{
									let m = ConditionExpressionUtilities.validateFullDate(values[i]);
									if (m)
										return m;
								}
								return null;
							case 'MONTHDAY':	// intended for textbox, not picklist of definitions
								for (let i = 0; i < values.length; i++)
								{
									let m = ConditionExpressionUtilities.validateMonthAndDay(values[i]);
									if (m)
										return m;
								}
								return null;
						}
					return null;
				default:
					return null;
			}

		}

		/**
		 * Validates a string that should represent a value date in this format:
		   MM/dd/yyyy.
		 * @param value
		 * @returns If no errors, return null. Otherwise, return an error message.
		 */
		public static validateFullDate(value: string): string
		{
			let dateP = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
			try
			{
				let m = dateP.exec(value);
				if (m)
				{
					if (!new Date(parseInt(m[3], 10), parseInt(m[1], 10), parseInt(m[2], 10)))
						throw new Error();
				}
			}
			catch (e)
			{
				return 'Date is not a valid format';
			}

			return null;
		}

		/**
		 * Validates a string that should represent a value date in this format:
		   MM-dd or MM/dd.
		 * @param value
		 * @returns If no errors, return null. Otherwise, return an error message.
		 */
		public static validateMonthAndDay(value: string): string
		{
			let dateP = /^(\d{1,2})\/(\d{1,2})$/;
			try
			{
				let m = dateP.exec(value);
				if (m)
				{
					if (!new Date(2000, parseInt(m[1], 10), parseInt(m[2], 10)))	// year 2000 is a leap year
						throw new Error();
				}
			}
			catch (e)
			{
				return 'Date is not a valid format';
			}

			return null;
		}

		/**
		 * Converts any ConditionValues that differ between internal and user displayed values
		   from user displayed to internal.
		 * @param operator
		 * @param values
		 * @returns The original values or the converted values where applicable.
		 */
		public static userToInternalValue(definition: Definitions.Definition,
			operator: ConditionOperator, values: Array<string>,
			dateElements?: Conditions.ConditionDateElements|Conditions.ConditionIntervalDateElements,
			definitions? : StringDictionary<Definitions.Definition>): Array<string>
		{
			let map = ConditionExpressionUtilities.operatorToNameMap(definition, operator, dateElements, definitions);
			if (map)
			{
				let newValues: Array<string> = [];
				for (let i = 0; i < values.length; i++)
				{
					newValues.push(values[i])
					for (let key in map)
					{
						if (map[key] === values[i])
						{
							newValues[i] = key;
							break;
						}
					}
				}
				return newValues;
			}
			return values;

		}

		/**
		 * Text to show in the editor widget's placeholder based on the inputs.
		 * @param operator
		 * @returns 0 when none allowed.
		 */
		public static toPlaceholder(operator: Conditions.ConditionOperator,
			dateElements?: Conditions.ConditionDateElements|Conditions.ConditionIntervalDateElements,
			definitions? : StringDictionary<Definitions.Definition>): string
		{
			switch (operator)
			{
				case 'DATEON':
				case 'DATEAFTER':
				case 'DATEBEFORE':
				case 'DATEONORAFTER':
				case 'DATEONORBEFORE':
				case 'DATENOTON':
					if (definitions)
						return 'Definition';
					switch (dateElements)
					{
						case 'DATE':
							return 'MM/DD/YYYY';
						case 'MONTHDAY':
							return 'MM/DD';
						case 'MONTHYEAR':
							return 'MM/YYYY';
						case 'MONTH':
							return 'MONTH';
						case 'DAYOFWEEK':
							return 'DAYOFWEEK';
						case 'DAYINMONTH':
							return 'DAYINMONTH';
					}
					break;

				case 'DATEINTERVALIS':
				case 'DATEINTERVALISBEFORE':
				case 'DATEINTERVALISAFTER':
					return 'Definition';
				default:
					return 'Value';

			}
		}


		/**
			* The original string can be a number of patterns.
			* This uses the known qualities about the data to resolve them into
			* something that can be compared with normal javascript comparison operators.
			* Patterns include:
			* - Not a DateExpression, use the value verbatim.
			* - Value contains a definition: lookup the string from constant or
			*   provide a default date of today for a Parameter.
			* - DateElements = Month. Get the month of a valid Date object or
			*   the value must be a number (as a string) between 0 and 11.
			* - DateElements = DayOfWeek. Get the DayOfWeek of a valid Date object or
			*   the value must be a number between 0 and 6.
			* - DateElements = MonthYear. Get the month and year of a valid Date object or
			*   the value must be a string pattern of MM/yyyy.
			* - DateElements = MonthDay. Get the month and date of a valid Date object or
			*   the value must be a string pattern of MM/dd.
			* - DateElements = DayInMonth. Get the day of a valid Date object or
			*   the value must be a number (as a string) between -31 and 31
			*   where negatives are number of days from the last day of month. 0 is not valid.
			* @param source - The value to resolve.
			* @param leftSide - When true, the value is from the Definition found
			  on the left side of the operator. When false, the value is from
			  the ConditionValues on the right side of the operator.
			  In that case, the value may be an actual Definition name whose value
			  needs to be extracted.
			* @param condition - Its class and values from ValueSource, and DateElements
			  are used.
			* @param definitions - The full definitions list, used to resolve
			  definition names found in ConditionValues.
			* @param filters - The full list of possible filters, along with any values
			  assigned by the user. Used to resolve values from definitions
			  found in ConditionValues.
			* returns  Javascript == operator does not work when comparing identical date values.
			  So we will compare the valueOf() when checking dates
			*/
		public static resolveForFilter(source: string, leftSide: boolean,
			condition: Conditions.ConditionExpression,
			definitions : StringDictionary<Definitions.Definition>,
			filter: { [key: string]: string }
			): string|number
		{
//#region stringToDate
			function stringToDate(orig: string): Date
			{
				let nd: Date = null;
				try
				{
					// requires this format: MM/dd/yyyy.
					let m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(orig);
					if (m && m.length)
					{
						let y = parseInt(m[3], 10);
						let mth = parseInt(m[1], 10) - 1;
						let d = parseInt(m[2], 10);
						nd = new Date(y, mth, d);
						if (isNaN(nd.getHours()))
							return null;
					// Date constructor allows months and days out of range, shifting the output date.
					// We don't allow that.
						if ((nd.getFullYear() === y) &&
							(nd.getMonth() === mth) &&
							(nd.getDate() === d))
							return nd;
					}
				}
				catch (ex)
				{
					// falls thru to return null intentionally
				}
				return null;
			}
//#endregion
			// Updates asString and asDate
			function resolveDefinition()
			{
				let name = source.trim();	// used against the filter parameter, so not lowercase, unlike when looking in Definitions.
				asString = Definitions.resolve({ name: name, profile: filter, definitions: definitions }).value;
				if (_.isNil(asString))
				{
					// resolve does not look in Constant. That's right for resolve which is
					// returning text to speak, and constant does not apply.
					let definition = definitions[name.toLowerCase()];
					if (definition instanceof Definitions.Constant)
						asString = definition.Value;

					if (!asString)
					{
						let today = new Date();
						asDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
					}
				}

			}
			let asString: string = source.trim();
			let asDate: Date = null;
			let asNumber: number = null;

			if (condition instanceof Conditions.ConditionDateExpression)
			{
				if ((condition.ValueSource === 'DEFINITION') && !leftSide)
				{
					resolveDefinition();
				}
				asDate = asDate ? asDate : stringToDate(asString);
				if (/^\-?\d+$/.test(asString))
					asNumber = asNumber ? asNumber: parseInt(asString, 10);

				let m;
				switch (condition.DateElements)
				{
					case 'DATE':
						if (asDate)
							return asDate.valueOf();
						break;
					case 'MONTH':
					// the values for month from the ConditionValues are 1..12
					// whereas the value from getMonth() is 0..11.
						if (asDate)
							return asDate.getMonth();
						if (!_.isNil(asNumber) && asNumber >= 1 && asNumber <= 12)
							return asNumber - 1;
						break;
					case 'DAYOFWEEK':
					// the values for month from the ConditionValues are 1..7
					// whereas the value from getMonth() is 0..6.
						if (asDate)
							return asDate.getDay();
						if (!_.isNil(asNumber) && asNumber >= 1 && asNumber <= 7)
							return asNumber - 1;
						break;
					case 'MONTHYEAR':
						if (asDate)
							return asDate.getMonth() + asDate.getFullYear() * 12;
						m = /^(\d{1,2})\/(\d{4})$/.exec(asString);
						if (m && m.length)
						{
							asNumber = parseInt(m[1], 10) - 1;
							if (asNumber >= 0 && asNumber < 12)
								return asNumber + parseInt(m[2], 10) * 12;
						}
						break;
					case 'MONTHDAY':
						if (!asDate)
							asDate = stringToDate(asString + '/2000');	// MM/dd + /yyyy, where year is leap lear
						if (asDate)
							return asDate.getDate() + asDate.getMonth() * 100;
						//m = /^(\d{1,2})\/(\d{1,2})$/.exec(asString);
						//if (m && m.length)
						//{
						//	return parseInt(m[2], 10) + parseInt(m[1], 10) * 100;
						//}
						break;
					case 'DAYINMONTH':
						if (asDate)
							return asDate.getDate();
						if (!_.isNil(asNumber))
						{
							if (asNumber >= 1)
								return asNumber;
							//!!NOT sure if we can support "last" days
							// because we don't know the month and year.
						}
						break;
				}
				throw new Error('Invalid date');
			}	// end if isDateExp
			else if (condition instanceof Conditions.ConditionDateIntervalExpression)
			{
				if (!leftSide)
					resolveDefinition();
				asDate = asDate ? asDate : stringToDate(asString);
				if (asDate)
					return asDate.valueOf();
				throw new Error('Invalid date');
			}	// end if isDateExp
			return asString;
		}

		/**
		 * Calculates the number of days between two dates.
		 * All partial days are rounded up.
		 * @param leftTicks - Date object's valueOf() result for the date on the left side of the conditionOperator.
		 * @param rightTicks- Date object's valueOf() result for the date on the right side of the conditionOperator.
		 * @returns A positive number means the left was less than the right
		 * A negative number means the right was less than the left.
		 */
		public static calcDaysDifference(leftTicks: number, rightTicks: number) : number
		{
			// Each value in milliseconds
			let left = new Date(leftTicks).getTime();
			let right = new Date(rightTicks).getTime();

			let difference = right - left;

			let dayInMS = 1000 * 60 * 60 * 24;
			return Math.round(difference / dayInMS);
		}

		/**
		 * Evaluates the elements of a Date Interval Expression to determine if
		 * the input dates match the expression.
		 * All partial days are rounded up.
		 * @param leftTicks - Date object's valueOf() result for the date on the left side of the conditionOperator.
		 * @param rightTicks- Date object's valueOf() result for the date on the right side of the conditionOperator.
		 * @param numOfDaysToCompare - Number of days that is compared to the result of calculated number of days
		 * @param conditionOperator - How to compare the calculated NumberOfDays to numOfDaysToCompare
		 * @param relationOperator - Determines whether to compare if left or right is later.
		 */
		public static isDatesDifferenceMatch(leftTicks: number, rightTicks: number, conditionOperator: ConditionOperator,
			numOfDaysToCompare: number,
			relationOperator: ConditionDateRelationOperator) : boolean
		{
			let calcNumOfDays = ConditionExpressionUtilities.calcDaysDifference(leftTicks, rightTicks);
			switch (relationOperator)
			{
				case 'BEFORE':
					if (calcNumOfDays < 0)
						return false;
					break;
				case 'AFTER':
					if (calcNumOfDays > 0)
						return false;
					break;
			}
			let difference = Math.abs(calcNumOfDays) - numOfDaysToCompare;
			switch (conditionOperator)
			{
				case 'DATEINTERVALIS':
					return difference === 0;
				case 'DATEINTERVALISATLEAST':
					return difference >= 0;
				case 'DATEINTERVALISWITHIN':
					return difference <= 0;
				default:
					throw new Error('Unsupported');
			}
		}

		/**
		 * Evaluates the elements of a Date Interval Expression to determine if
		 * the input dates match the expression.
		 * All partial days are rounded up.
		 * @param leftTicks - Date object's valueOf() result for the date on the left side of the conditionOperator.
		 * @param rightTicks- Date object's valueOf() result for the date on the right side of the conditionOperator.
		 * @param numOfDaysToCompare - Number of days that is compared to the result of calculated number of days
		 * @param conditionOperator - How to compare the calculated NumberOfDays to numOfDaysToCompare
		 * @param relationOperator - Determines whether to compare if left or right is later.
		 */
		public static isDatesWithoutYearDifferenceMatch(leftTicks: number, rightTicks: number, conditionOperator: ConditionOperator,
			numOfDaysToCompare: number,
			relationOperator: ConditionDateRelationOperator) : boolean
		{

			let leftDate = new Date(leftTicks);
			let rightDate = new Date(rightTicks);

			//Convert numOfDaysToCompare from days to ms
			let dayInMs = 1000 * 60 * 60 * 24;

			//Programatically get days in year due to leap years
			let startYear = new Date(rightDate.getFullYear(), 0, 1).valueOf();
			let endYear = new Date(rightDate.getFullYear() + 1, 0, 1).valueOf();
			let diff = endYear - startYear;
			let daysInYear = Math.floor(diff / dayInMs);
	//    	console.log('Days In Year: ' + daysInYear);


			//Convert leftDate to day of year
			leftDate.setFullYear(rightDate.getFullYear());// fixes issue when on date is during leap year
			let diff1 = leftDate.valueOf() - startYear;
			let leftDayInYear = Math.floor(diff1 / dayInMs);
	//    	console.log(leftDayInYear);


			//Convert rightDate to day of year
			let diff2 = rightDate.valueOf() - startYear;
			let rightDayInYear = Math.floor(diff2 / dayInMs);
	//    	console.log(rightDayInYear);

			//BEFORE logic
			if (relationOperator.indexOf('BEFORE') > -1)	// supports both BEFORE and BEFOREANDAFTER
			{
				if (leftDayInYear > rightDayInYear)
					rightDayInYear += daysInYear;//To deal with wrapping around the year
				let datediff = rightDayInYear - leftDayInYear;
	//    		console.log(datediff);

				let result = false;
				switch (conditionOperator)
				{
					case 'DATEINTERVALIS':
						result = datediff === numOfDaysToCompare;
						break;

					case 'DATEINTERVALISWITHIN':
						result = datediff <= numOfDaysToCompare;
						break;

					case 'DATEINTERVALISATLEAST':
						throw new Error('Not supported');
	//    				result = datediff >= numOfDaysToCompare;
	//					break;
				}
				if (result)
					return true;

			}

			//AFTER logic
			if (relationOperator.indexOf('AFTER') > -1) // supports both AFTER and BEFOREANDAFTER
			{
				if (rightDayInYear > leftDayInYear)
					leftDayInYear += daysInYear;//To deal with wrapping around the year
				let datediff = leftDayInYear - rightDayInYear;
	//    		console.log(datediff);

				switch (conditionOperator)
				{
					case 'DATEINTERVALIS':
						return datediff === numOfDaysToCompare;

					case 'DATEINTERVALISWITHIN':
						return datediff <= numOfDaysToCompare

					case 'DATEINTERVALISATLEAST':
						throw new Error('Not supported');
	//    				return datediff >= numOfDaysToCompare;
				}

			}

			return false;
		}
	}
	//#endregion

	//#region support functions
	function translateQuestion(name: string, lang: string, application: Applications.Application): string
	{
		let key	= name.toLowerCase();
		if(key in application.Definitions)
		{
			let definition	= application.Definitions[key];
			if(definition instanceof Definitions.Variable && definition.RetrieveFrom === 'Question')
			{
				if(name[name.length - 3] === '_' && Languages.has(name.slice(-2).toLowerCase()))
					name	= name.slice(0, this.QuestionLabel.length - 3);

				if(lang !== 'en')
					name	= name + '_' + lang.toUpperCase();
			}
		}
		return name;
	}
}
