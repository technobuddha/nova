using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Functions
{
	internal static class RunMachine
	{
		internal static Value Run(Value value, IEnumerable<Function> functions, CultureInfo culture = null)
		{
			if(value		== null) throw new ArgumentNullException(nameof(value));
			if(functions	== null) throw new ArgumentNullException(nameof(functions));
			if(culture		== null) culture = CultureInfo.InvariantCulture;


			foreach(var function in functions)
				value = function.Evaluate(value, culture);
			return value;
		}

		internal static Value	Evaluate(string operationName, string actionName, Value value, IList<string> arguments, CultureInfo culture)
		{
			if(operations.ContainsKey(operationName))
				return operations[operationName].Evaluate(actionName, value, arguments, culture);
			else
				throw new InvalidOperationException($"Operation name '{operationName}' is invalid");
		}

		internal static	string	GenerateJS(string operationName, string actionName, IList<string> arguments, out SpokenAs spokenAs, out DataType dataType)
		{
			if(operations.ContainsKey(operationName))
				return operations[operationName].GenerateJS(actionName, arguments, out spokenAs, out dataType);
			else
				throw new InvalidOperationException($"Operation name '{operationName}' is invalid");
		}

		internal static Operation FindOperation(string operationName)
		{
			if(operations.ContainsKey(operationName))
				return operations[operationName];
			else
				throw new InvalidOperationException($"Operation name '{operationName}' is invalid");
		}


		internal static Procedure FindProcedure(string operationName, string procedureName)
		{
			return FindOperation(operationName).Find(procedureName);
		}

		/// <summary>
		/// Locates a converter from the "Converters" operation whose input and output values are a match.
		/// </summary>
		/// <remarks>
		/// <para>A Function will never have any arguments assigned. So Converter functions should not have arguments.</para>
		/// </remarks>
		/// <param name="input"></param>
		/// <param name="output"></param>
		/// <returns>The found procedure or null.</returns>
		internal static Function CreateFunctionForConverter(DataType input, DataType output)
		{
			Operation op = FindOperation(Operation.NameConversion);
			if (op != null)
			{
				Procedure pr = op.Find(input, output);
				if (pr != null)
					return new Function(op.Name, pr.Name, null);
			}
			return null;
		}

		/// <summary>
		/// Used by Convert to Boolean to be all of the legal strings representing false.
		/// All others are considered true. The test will have already converted the original value
		/// to lowercase and trimmed.
		/// </summary>
		internal static string[] falseEquivalents = { "false", "no", "0", ""};

		private static IDictionary<string, Operation>	operations = new Operation[]
		{
			new Operation
			(	Operation.NameList,
				new Procedure
				(	"Coordinate",
					DataType.DefinitionList,
					DataType.DefinitionList,
					SpokenAs.List,
					(value, arguments, culture)	=> ((ListValue)value).SetCoordinator((Coordinator)(Enum.Parse(typeof(Coordinator), arguments[0]))),
					(arguments)					=> $"value.coordinator = '{arguments[0]}'"
				),
				new Procedure
				(	"Count",
					DataType.DefinitionList,
					DataType.Number,
					SpokenAs.Number,
					(value, arguments, culture)	=> ((ListValue)value).Length,
					(arguments)					=> "value = value.list.length"
				)
			),
			new Operation
			(	Operation.NameTransform,
				new Procedure
				(	"Upper",
					DataType.String,
					DataType.String,
					SpokenAs.Text,
					(value, arguments, culture)	=> Presentation.UpperCase.Present((string)value, culture),
					(arguments)					=> "value = value.toUpperCase()"
				),
				new Procedure
				(	"Capital",
					DataType.String,
					DataType.String,
					SpokenAs.Text,
					(value, arguments, culture)	=> Presentation.CapitalCase.Present((string)value, culture),
					(arguments)					=> "value = value.toCapitalCase()"
				),
				new Procedure
				(	"CapitalWords",
					DataType.String,
					DataType.String,
					SpokenAs.Text,
					(value, arguments, culture)	=> ((string)value).ToCapitalWords(culture),
					(arguments)					=> "value = value.toCapitalWordsCase()"
				),
				new Procedure
				(	"Title",
					DataType.String,
					DataType.String,
					SpokenAs.Text,
					(value, arguments, culture)	=> Presentation.TitleCase.Present((string)value, culture),
					(arguments)					=> "value = value.toTitleCase()"
				),
				new Procedure
				(	"Lower",
					DataType.String,
					DataType.String,
					SpokenAs.Text,
					(value, arguments, culture)	=> Presentation.LowerCase.Present((string)value, culture),
					(arguments)					=> "value = value.toLowerCase()"
				),
				new Procedure
				(	"Small",
					DataType.String,
					DataType.String,
					SpokenAs.Text,
					(value, arguments, culture)	=> ((string)value).ToSmall(culture),
					(arguments)					=> "value = value.toSmallCase()"
				),
				new Procedure
				(	"SmallWords",
					DataType.String,
					DataType.String,
					SpokenAs.Text,
					(value, arguments, culture)	=> ((string)value).ToSmallWords(culture),
					(arguments)					=> "value = value.toSmallCase()"
				),
				new Procedure
				(	"Possessive",
					DataType.String,
					DataType.String,
					SpokenAs.Text,
					(value, arguments, culture)	=> ((string)value).Possessive(),
					(arguments)					=> "value = value.possessive()"
				),
				new Procedure
				(	"Plural",
					DataType.String,
					DataType.String,
					SpokenAs.Text,
					(value, arguments, culture)	=> ((string)value).Plural(),
					(arguments)					=> "value = value.plural()"
				),
				new Procedure
				(	"Year",
					DataType.Date,
					DataType.Number,
					SpokenAs.Year,
					(value, arguments, culture)	=> ((DateTime)value).Year,
					(arguments)					=> "value = Date(value).getFullYear()"
				),
				new Procedure
				(	"Month",
					DataType.Date,
					DataType.Number,
					SpokenAs.Month,
					(value, arguments, culture)	=> ((DateTime)value).Month,
					(arguments)					=> "value = Date(value).getMonth() + 1"
				),
				new Procedure
				(	"Day",
					DataType.Date,
					DataType.Number,
					SpokenAs.Number,
					(value, arguments, culture)	=> ((DateTime)value).Day,
					(arguments)					=> "value = Date(value).getDate()"
				)
			),
			new Operation
			(	Operation.NameFormat,
				//NOTE: Date patterns are all in US culture format right now.
				new Procedure
				(	"ShortDate",
					DataType.Date,
					DataType.String,
					SpokenAs.UNKNOWN,
					(value, arguments, culture)	=> Formatting.ShortDate.Format(new Value(value), culture),
					(arguments)					=> ""	// not supported in code gen
				),
				new Procedure
				(	"AbbreviatedDate",
					DataType.Date,
					DataType.String,
					SpokenAs.UNKNOWN,
					(value, arguments, culture)	=> Formatting.AbbreviatedDate.Format(new Value(value), culture),
					(arguments)					=> ""	// not supported in code gen
				),
				new Procedure
				(	"LongDate",
					DataType.Date,
					DataType.String,
					SpokenAs.UNKNOWN,
					(value, arguments, culture)	=> Formatting.LongDate.Format(new Value(value), culture),
					(arguments)					=> ""	// not supported in code gen
				),
				new Procedure
				(	"AbbreviatedDayOfWeek",
					DataType.Date,
					DataType.String,
					SpokenAs.UNKNOWN,
					(value, arguments, culture)	=> Formatting.AbbreviatedDayOfWeek.Format(new Value(value), culture),
					(arguments)					=> ""	// not supported in code gen
				),
				new Procedure
				(	"FullDayOfWeek",
					DataType.Date,
					DataType.String,
					SpokenAs.UNKNOWN,
					(value, arguments, culture)	=> Formatting.FullDayOfWeek.Format(new Value(value), culture),
					(arguments)					=> ""	// not supported in code gen
				),
				new Procedure
				(	"Year",
					DataType.Date,
					DataType.String,
					SpokenAs.UNKNOWN,
					(value, arguments, culture)	=> Formatting.Year.Format(new Value(value), culture),
					(arguments)					=> ""	// not supported in code gen
				),

				new Procedure
				(	"ShortMonth",
					DataType.Date,
					DataType.String,
					SpokenAs.UNKNOWN,
					(value, arguments, culture)	=> Formatting.ShortMonth.Format(new Value(value), culture),
					(arguments)					=> ""	// not supported in code gen
				),
				new Procedure
				(	"AbbreviatedMonth",
					DataType.Date,
					DataType.String,
					SpokenAs.UNKNOWN,
					(value, arguments, culture)	=> Formatting.AbbreviatedMonth.Format(new Value(value), culture),
					(arguments)					=> ""	// not supported in code gen
				),
				new Procedure
				(	"FullMonth",
					DataType.Date,
					DataType.String,
					SpokenAs.UNKNOWN,
					(value, arguments, culture)	=> Formatting.FullMonth.Format(new Value(value), culture),
					(arguments)					=> ""	// not supported in code gen
				),
				new Procedure
				(	"DayOfMonth",
					DataType.Date,
					DataType.String,
					SpokenAs.UNKNOWN,
					(value, arguments, culture)	=> Formatting.DayOfMonth.Format(new Value(value), culture),
					(arguments)					=> ""	// not supported in code gen
				),
				new Procedure
				(	"TimeOfDay12h",
					DataType.Date,
					DataType.String,
					SpokenAs.UNKNOWN,
					(value, arguments, culture)	=> Formatting.TimeOfDay12h.Format(new Value(value), culture),
					(arguments)					=> ""	// not supported in code gen
				),
				new Procedure
				(	"TimeOfDay24h",
					DataType.Date,
					DataType.String,
					SpokenAs.UNKNOWN,
					(value, arguments, culture)	=> Formatting.TimeOfDay24h.Format(new Value(value), culture),
					(arguments)					=> ""	// not supported in code gen
				),
				new Procedure
				(	"PhoneStyle1",
					DataType.String,
					DataType.String,
					SpokenAs.UNKNOWN,
					(value, arguments, culture)	=> Formatting.PhoneStyle1.Format(new Value(value), culture),
					(arguments)					=> ""	// not supported in code gen
				),
				new Procedure
				(	"PhoneStyle2",
					DataType.String,
					DataType.String,
					SpokenAs.UNKNOWN,
					(value, arguments, culture)	=> Formatting.PhoneStyle2.Format(new Value(value), culture),
					(arguments)					=> ""	// not supported in code gen
				),

				new Procedure
				(	"Currency",
					DataType.Number,
					DataType.String,
					SpokenAs.Number,
					(value, arguments, culture)	=> ((double)value).ToString($"C{arguments[0]}", culture),
					(arguments)					=> $"value = Number.parseFloat(value).format('C{arguments[0]}')"
				),
				new Procedure
				(	"Scientific",
					DataType.Number,
					DataType.String,
					SpokenAs.Number,
					(value, arguments, culture)	=> ((double)value).ToString($"E{arguments[0]}", culture),
					(arguments)					=> $"value = Number.parseFloat(value).format('E{arguments[0]}')"
				),
				new Procedure
				(	"Number",
					DataType.Number,
					DataType.String,
					SpokenAs.Number,
					(value, arguments, culture)	=> ((double)value).ToString($"N{arguments[0]}", culture),
					(arguments)					=> $"value = Number.parseFloat(value).format('N{arguments[0]}')"
				),
				new Procedure
				(	"Percent",
					DataType.Number,
					DataType.String,
					SpokenAs.Number,
					(value, arguments, culture)	=> ((double)value).ToString($"P{arguments[0]}", culture),
					(arguments)					=> $"value = Number.parseFloat(value).format('P{arguments[0]}')"
				)
			),
			new Operation
			(	Operation.NameConversion,
				new Procedure
				(	"Date",
					DataType.String,
					DataType.Date,
					SpokenAs.UNKNOWN,
					(value, arguments, culture)	=> DateTime.Parse((string)value, culture),	// expected: throws FormatException
					(arguments)					=> "value = Date.fromString(value)"
				),
				new Procedure
				(	"Number",
					DataType.String,
					DataType.Number,
					SpokenAs.UNKNOWN,
					(value, arguments, culture)	=> Convert.ToDouble((string)value, culture),	// expected: throws FormatException
					(arguments)					=> "value = Number.parseFloat(value)"
				),
				new Procedure
				(	"Boolean",
					DataType.String,
					DataType.Boolean,
					SpokenAs.UNKNOWN,
					(value, arguments, culture)	=> falseEquivalents.Contains(((string)value).Trim().ToLowerInvariant()) ? false : true,
					(arguments)					=> "value = ['false', 'no', '0', ''].indexOf(value.trim().toLowerCase()) > -1 ? false : true"
				)
			)
		}.ToDictionary((o) => o.Name);
	}
}
