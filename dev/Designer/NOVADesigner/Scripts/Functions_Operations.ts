namespace Functions
{
	export const operations:	StringDictionary<Operation> =
	_.keyBy
	(
		[
			new Operation
			(
				{
					name:		'List',
					legend:		'List',
					procedures:
					[
						new Procedure
						(
							{
								name:		'Coordinate',
								legend:		'Coordinate With',
								input:		'DefinitionList',
								output:		'DefinitionList',
								spokenAs:	'List',
								execute:	(p) => p.value.coordinate(p.arguments[0] as Definitions.Coordinator, p.definitions, p.language),
								arguments:	[ { type: 'Choice', choices: _.omit(Definitions.coordinatorLegend, 'Count') } ],
								speech:		true,
								sms:		true,
								email:		true,
							}
						),
						new Procedure
						(
							{
								name:		'Count',
								legend:		'Count Values',
								input:		'DefinitionList',
								output:		'Number',
								spokenAs:	'Number',
								execute:	(p) => p.value.coordinate('Count', p.definitions, p.language, p.profile),
								speech:		true,
								sms:		true,
								email:		true,
							}
						),
					]
				}
			),
			new Operation
			(
				{
					name:		'Transform',
					legend:		'Transform To',
					procedures:
					[
						new Procedure
						(
							{
								name:		'Upper',
								legend:		'Upper Case',
								input:		'String',
								output:		'String',
								spokenAs:	'Text',
								execute:	(p) => new Value(p.value.data.toUpperCase(), 'String'),
								speech:		false,
								sms:		true,
								email:		true
							}
						),
						new Procedure
						(
							{
								name:		'Capital',
								legend:		'Capitalize',
								input:		'String',
								output:		'String',
								spokenAs:	'Text',
								execute:	(p) => new Value(p.value.data.toCapitalCase(), 'String'),
								speech:		false,
								sms:		true,
								email:		true
							}
						),
						new Procedure
						(
							{
								name:		'CapitalWords',
								legend:		'Capitalize words',
								input:		'String',
								output:		'String',
								spokenAs:	'Text',
								execute:	(p) => new Value(p.value.data.toCapitalWordsCase(), 'String'),
								speech:		false,
								sms:		true,
								email:		true
							}
						),
						new Procedure
						(
							{
								name:		'Title',
								legend:		'Title Case',
								input:		'String',
								output:		'String',
								spokenAs:	'Text',
								execute:	(p) => new Value(p.value.data.toTitleCase(), 'String'),
								speech:		false,
								sms:		true,
								email:		true
							}
						),
						new Procedure
						(
							{
								name:		'Lower',
								legend:		'Lower Case',
								input:		'String',
								output:		'String',
								spokenAs:	'Text',
								execute:	(p) => new Value(p.value.data.toLowerCase(), 'String'),
								speech:		false,
								sms:		true,
								email:		true
							}
						),
						new Procedure
						(
							{
								name:		'Possessive',
								legend:		'Possessive Form',
								input:		'String',
								output:		'String',
								spokenAs:	'Text',
								execute:	(p) => new Value(p.value.data.possessive(), 'String'),
								speech:		true,
								sms:		true,
								email:		true
							}
						),
						new Procedure
						(
							{
								name:		'Plural',
								legend:		'Plural Form',
								input:		'String',
								output:		'String',
								spokenAs:	'Text',
								execute:	(p) => new Value(p.value.data.plural(), 'String'),
								speech:		true,
								sms:		true,
								email:		true
							}
						),
						new Procedure
						(
							{
								name:		'Year',
								legend:		'Year',
								input:		'Date',
								output:		'Number',
								spokenAs:	'Year',
								execute:	(p) => new Value(Date.fromString(p.value.data).getFullYear(), 'Number'),
								speech:		true,
								sms:		true,
								email:		true
							}
						),
						new Procedure
						(
							{
								name:		'Month',
								legend:		'Month',
								input:		'Date',
								output:		'Number',
								spokenAs:	'Month',
								execute:	(p) => new Value(Date.fromString(p.value.data).getMonth() + 1, 'Number'),
								speech:		true,
								sms:		true,
								email:		true
							}
						),
						new Procedure
						(
							{
								name:		'Day',
								legend:		'Day',
								input:		'Date',
								output:		'Number',
								spokenAs:	'Number',
								execute:	(p) => new Value(Date.fromString(p.value.data).getDate(), 'Number'),
								speech:		true,
								sms:		true,
								email:		true
							}
						),
					]
				}
			),
			new Operation
			(
				{
					name:		'Format',
					legend:		'Format As',
					procedures:
					[
					new Procedure
						(
							{
								name:		'ShortDate',
								legend:		()=> resolveDateFormatName('ShortDate', 'shortDate'),
								input:		'Date',
								output:		'String',
								spokenAs:	'Date',
								execute:	(p) => null/* NOT SUPPORTED*/,
								speech:		false,
								sms:		true,
								email:		true
							}
						),
					new Procedure
						(
							{
								name:		'AbbreviatedDate',
								legend:		()=> resolveDateFormatName('AbbreviatedDate', 'mediumDate'),
								input:		'Date',
								output:		'String',
								spokenAs:	'Date',
								execute:	(p) => null/* NOT SUPPORTED*/,
								speech:		false,
								sms:		true,
								email:		true
							}
						),

					new Procedure
						(
							{
								name:		'LongDate',
								legend:		()=> resolveDateFormatName('LongDate', 'longDate'),
								input:		'Date',
								output:		'String',
								spokenAs:	'Date',
								execute:	(p) => null/* NOT SUPPORTED*/,
								speech:		false,
								sms:		true,
								email:		true
							}
						),

					new Procedure
						(
							{
								name:		'AbbreviatedDayOfWeek',
								legend:		()=> resolveDateFormatName('AbbreviatedDayOfWeek', 'W'),
								input:		'Date',
								output:		'String',
								spokenAs:	'Date',
								execute:	(p) => null/* NOT SUPPORTED*/,
								speech:		false,
								sms:		true,
								email:		true
							}
						),

					new Procedure
						(
							{
								name:		'FullDayOfWeek',
								legend:		()=> resolveDateFormatName('FullDayOfWeek', 'WWW'),
								input:		'Date',
								output:		'String',
								spokenAs:	'Date',
								execute:	(p) => null/* NOT SUPPORTED*/,
								speech:		false,
								sms:		true,
								email:		true
							}
						),

					new Procedure
						(
							{
								name:		'Year',
								legend:		()=> resolveDateFormatName('Year', 'YYYY'),
								input:		'Date',
								output:		'String',
								spokenAs:	'Date',
								execute:	(p) => null/* NOT SUPPORTED*/,
								speech:		false,
								sms:		true,
								email:		true
							}
						),

					new Procedure
						(
							{
								name:		'ShortMonth',
								legend:		()=> resolveDateFormatName('ShortMonth', 'M'),
								input:		'Date',
								output:		'String',
								spokenAs:	'Date',
								execute:	(p) => null/* NOT SUPPORTED*/,
								speech:		false,
								sms:		true,
								email:		true
							}
						),

					new Procedure
						(
							{
								name:		'AbbreviatedMonth',
								legend:		()=> resolveDateFormatName('AbbreviatedMonth', 'MMM'),
								input:		'Date',
								output:		'String',
								spokenAs:	'Date',
								execute:	(p) => null/* NOT SUPPORTED*/,
								speech:		false,
								sms:		true,
								email:		true
							}
						),

					new Procedure
						(
							{
								name:		'FullMonth',
								legend:		()=> resolveDateFormatName('FullMonth', 'MMMM'),
								input:		'Date',
								output:		'String',
								spokenAs:	'Date',
								execute:	(p) => null/* NOT SUPPORTED*/,
								speech:		false,
								sms:		true,
								email:		true
							}
						),

					new Procedure
						(
							{
								name:		'DayOfMonth',
								legend:		()=> resolveDateFormatName('DayOfMonth', 'D'),
								input:		'Date',
								output:		'String',
								spokenAs:	'Date',
								execute:	(p) => null/* NOT SUPPORTED*/,
								speech:		false,
								sms:		true,
								email:		true
							}
						),

					new Procedure
						(
							{
								name:		'TimeOfDay12h',
								legend:		()=> resolveDateFormatName('TimeOfDay12h', 'shortTime'),
								input:		'Date',
								output:		'String',
								spokenAs:	'Date',
								execute:	(p) => null/* NOT SUPPORTED*/,
								speech:		false,
								sms:		true,
								email:		true
							}
						),

					new Procedure
						(
							{
								name:		'TimeOfDay24h',
								legend:		()=> resolveDateFormatName('TimeOfDay24h', 'hh:mm'),
								input:		'Date',
								output:		'String',
								spokenAs:	'Date',
								execute:	(p) => null/* NOT SUPPORTED*/,
								speech:		false,
								sms:		true,
								email:		true
							}
						),

					new Procedure
						(
							{
								name:		'PhoneStyle1',
								legend:		()=> Definitions.formattingLegend['PhoneStyle1'],
								input:		'String',
								output:		'String',
								spokenAs:	'Date',
								execute:	(p) => null/* NOT SUPPORTED*/,
								speech:		false,
								sms:		true,
								email:		true
							}
						),

					new Procedure
						(
							{
								name:		'PhoneStyle2',
								legend:		()=> Definitions.formattingLegend['PhoneStyle2'],
								input:		'String',
								output:		'String',
								spokenAs:	'Date',
								execute:	(p) => null/* NOT SUPPORTED*/,
								speech:		false,
								sms:		true,
								email:		true
							}
						),


						new Procedure
						(
							{
								name:		'Currency',
								legend:		()=> Definitions.formattingLegend['Currency'],
								input:		'Number',
								output:		'String',
								spokenAs:	'Number',
								arguments:	[ { type: 'Integer', before: 'With', after: 'decimal places.', min: 0 } ],
								execute:	(p) => new Value(Number(p.value).format(`C${p.arguments[0]}`), 'String'),
								speech:		false,
								sms:		true,
								email:		true
							}
						),
						new Procedure
						(
							{
								name:		'Scientific',
								legend:		()=> Definitions.formattingLegend['Scientific'],
								input:		'Number',
								output:		'String',
								spokenAs:	'Number',
								arguments:	[ { type: 'Integer', before: 'With', after: 'decimal places.', min: 0 } ],
								execute:	(p) => new Value(Number(p.value).format(`E${p.arguments[0]}`), 'String'),
								speech:		false,
								sms:		true,
								email:		true
							}
						),
						new Procedure
						(
							{
								name:		'Number',
								legend:		()=> Definitions.formattingLegend['Number'],
								input:		'Number',
								output:		'String',
								spokenAs:	'Number',
								arguments:	[ { type: 'Integer', before: 'With', after: 'decimal places.', min: 0 } ],
								execute:	(p) => new Value(Number(p.value).format(`N${p.arguments[0]}`), 'String'),
								speech:		false,
								sms:		true,
								email:		true
							}
						),
						new Procedure
						(
							{
								name:		'Percent',
								legend:		()=> Definitions.formattingLegend['Percent'],
								input:		'Number',
								output:		'String',
								spokenAs:	'Number',
								arguments:	[ { type: 'Integer', before: 'With', after: 'decimal places.', min: 0 } ],
								execute:	(p) => new Value(Number(p.value).format(`P${p.arguments[0]}`), 'String'),
								speech:		false,
								sms:		true,
								email:		true
							}
						)
					],
				}
			),

			new Operation
			(
				{
					name: 'Conversion',
					legend: 'Convert To',
					procedures:
					[
						new Procedure
						(
							{
								name: 'Date',
								legend: 'Date',
								input: 'String',
								output: 'Date',
								spokenAs: null,
								execute: (p) => new Value(Date.fromString(p.value.data), 'Date'),
								speech: true,
								sms: true,
								email: true
							}
						),
						new Procedure
						(
							{
								name: 'Number',
								legend: 'Number',
								input: 'String',
								output: 'Number',
								spokenAs: null,
								execute: (p) => new Value(Number(p.value), 'Number'),
								speech: true,
								sms: true,
								email: true
							}
						),
						new Procedure
						(
							{
								name: 'Boolean',
								legend: 'Boolean',
								input: 'String',
								output: 'Boolean',
								spokenAs: null,
// ReSharper disable once TernaryCanBeReplacedByItsCondition
								execute: (p) => new Value(['false', 'no', '0', ''].indexOf(p.value.data.trim().toLowerCase()) > -1 ? false : true, 'Boolean'),
								speech: true,
								sms: true,
								email: true
							}
						),
					]
				}
			)
		],
		'name'
	);

	/**
	 * Used by the legends of various date formatters to express their actual format.
	 * @param name
	 * @param mask
	 */
	function resolveDateFormatName(name: string, mask: string): string
	{
		let now = new Date();
		return Definitions.formattingLegend[name] + ' (' + now.format(mask) + ')';
	}
}
