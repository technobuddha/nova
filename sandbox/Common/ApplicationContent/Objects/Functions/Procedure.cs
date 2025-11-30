using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Functions
{
	public class Procedure
	{
		public Procedure
		(
			string												name,
			DataType											input,
			DataType											output,
			SpokenAs											spokenAs,
			Func<object, IList<string>, CultureInfo, object>	execute,
			Func<IList<string>, string>							executeJS
		)
		{
			this.Name		= name;
			this.Input		= input;
			this.Output		= output;
			this.SpokenAs	= spokenAs;
			this.Execute	= execute;
			this.ExecuteJS	= executeJS;
		}

		public		string												Name		{ get; private set; }

		public		DataType											Input		{ get; private set; }

		public		DataType											Output		{ get; private set; }

		public		SpokenAs											SpokenAs	{ get; private set; }

		public		Func<object, IList<string>, CultureInfo, object>	Execute		{ get; private set; }

		public		Func<IList<string>, string>							ExecuteJS	{ get; private set; }

		public Value Evaluate(Value value, IList<string> arguments, CultureInfo culture)
		{
			if(value == null)										throw new ArgumentNullException(nameof(value), "Can not be NULL");
			if(value.DataType != this.Input)						throw new ArgumentException($"DataType must be {this.Input.ToString()}", nameof(value));

			var obj	= this.Execute(value.Data, arguments, culture);
			if(!this.Output.ObjectIsCorrectType(obj))				throw new InvalidOperationException($"Execute returned type {obj.GetType().Name}");

			return new Value(obj, this.Output);
		}


		public string GenerateJS(IList<string> arguments, out SpokenAs spokenAs, out DataType dataType)
		{
			spokenAs	= this.SpokenAs;
			dataType	= this.Output;
			return this.ExecuteJS(arguments);
		}
	}
}
