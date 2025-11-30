using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Functions
{
	[JsonObject(MemberSerialization.OptIn, ItemTypeNameHandling=TypeNameHandling.None)]
	public class Function
	{
		public Function(string operationName, string procedure, List<string> arguments)
		{
			this.Operation	= operationName;
			this.Procedure	= procedure;
			this.Arguments	= arguments;
		}

		[JsonProperty]
		public			string							Operation			{ get; private set; }

		[JsonProperty]
		public			string							Procedure			{ get; private set; }

		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public			List<string>					Arguments			{ get; private set; }

		public Value Evaluate(Value value, CultureInfo culture)
		{
			return RunMachine.Evaluate(this.Operation, this.Procedure, value, this.Arguments, culture);
		}

		public string GenerateJS(out SpokenAs spokenAs, out DataType dataType)
		{
			return RunMachine.GenerateJS(this.Operation, this.Procedure, this.Arguments, out spokenAs, out dataType);
		}

		public bool Same(string operationName, string procedure)
		{
			return this.Operation.Equals(operationName) && this.Procedure.Equals(procedure);
		}

		/// <summary>
		/// Adds to the list, but only if the operation and procedure don't already exist in the list.
		/// If added, the function is at the end.
		/// If needed, a Converter function is inserted before the new function.
		/// </summary>
		/// <param name="functions">If null, it will be replaced by a new list.</param>
		/// <param name="operationName"></param>
		/// <param name="procedureName"></param>
		/// <param name="arguments"></param>
		/// <param name="priorDataType">Data type of the prior action. Only used if there are no functions already
		/// defined. This value is determined from the last function if one exists.
		/// This is usually the DataType on the source Definition.</param>
		/// <param name="onlyOneOperationName">When true, it is a duplicate so long as there are any with the same operation name.</param>
		/// <param name="otherConflictingProcedureNames">If the operation can conflict with several procedure names,
		/// add the rest here.</param>
		/// <returns>When true, the function was added.</returns>
		public static bool TryToAdd(ref IList<Function> functions, string operationName, string procedureName, List<string> arguments,
			DataType priorDataType,
			bool onlyOneOperationName = false,
			params string[]otherConflictingProcedureNames)
		{
			if (functions == null)
				functions = new List<Function>();
			else if (functions.FirstOrDefault((f) => 
					onlyOneOperationName ? 
					f.Operation.Equals(operationName):
					f.Same(operationName, procedureName)
				) != null)
				return false;
			if (otherConflictingProcedureNames != null)
				foreach (string name in otherConflictingProcedureNames)
					if (functions.FirstOrDefault((f) => f.Same(operationName, name)) != null)
						return false;
		// does it need a datatype converter?
			if (functions.Count > 0)
			{	
				Function priorFn = functions[functions.Count - 1];
				Procedure priorPr = RunMachine.FindProcedure(priorFn.Operation, priorFn.Procedure);
				if (priorPr == null)
					throw new InvalidOperationException("Functions should always have a matching Procedure.");
				priorDataType = priorPr.Output;
			}
			Procedure pr = RunMachine.FindProcedure(operationName, procedureName);
			if (pr == null)
				throw new InvalidOperationException("Requests should always match to an existing Procedure.");
			if (pr.Input != priorDataType)
			{
				Function converter = RunMachine.CreateFunctionForConverter(priorDataType, pr.Input);
				if (converter == null)
					throw new InvalidOperationException($"No Function registered to converter from {priorDataType} to {pr.Input}.");
				functions.Add(converter);
			}
			functions.Add(new Function(operationName, procedureName, arguments));
			return true;
		}
	}
}
