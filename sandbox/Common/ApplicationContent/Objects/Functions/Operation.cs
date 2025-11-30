using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Functions
{
	public class Operation
	{
		// Names assigned to the Name property here
		public const string NameTransform = "Transform";
		public const string NameList = "List";
		public const string NameFormat = "Format";
		public const string NameConversion = "Conversion";

		public			Operation(string operationName, params Procedure[] procedures)
		{
			this.Name		= operationName;
			this.Procedures	= procedures.ToDictionary((p) => p.Name);
		}

		public				string								Name			{ get; private set; }
		public				IDictionary<string, Procedure>		Procedures		{ get; private set; }

		public				Value								Evaluate(string procedureName, Value value, IList<string> arguments, CultureInfo culture)
		{
			if(this.Procedures.ContainsKey(procedureName))
				return this.Procedures[procedureName].Evaluate(value, arguments, culture);
			else
				throw new InvalidOperationException($"Operation {this.Name} does not support procedure '{procedureName}'");
		}

		public				string								GenerateJS(string procedureName, IList<string> arguments, out SpokenAs spokenAs, out DataType dataType)
		{
			if(this.Procedures.ContainsKey(procedureName))
				return this.Procedures[procedureName].GenerateJS(arguments, out spokenAs, out dataType);
			else
				throw new InvalidOperationException($"Operation {this.Name} does not support procedure '{procedureName}'");
		}

		public Procedure Find(string procedureName)
		{
			if(this.Procedures.ContainsKey(procedureName))
				return this.Procedures[procedureName];
			else
				throw new InvalidOperationException($"Operation {this.Name} does not support procedure '{procedureName}'");
		}

		/// <summary>
		/// Find a Procedure whose input and output match the requirements.
		/// </summary>
		/// <param name="input"></param>
		/// <param name="output"></param>
		/// <returns>Found item or null if not found.</returns>
		public Procedure Find(DataType input, DataType output)
		{
			foreach (var item in this.Procedures)
			{
				if (item.Value.Input == input && item.Value.Output == output)
					return item.Value;
			}
			return null;
		}
	}
}
