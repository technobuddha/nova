using System;
using System.Collections.Generic;
using System.Linq;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContent.Objects.Functions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Conditions
{
	/// <summary>
	/// A ConditionDateExpression is a variation of ConditionExpression that is built around treating
	/// its values as real dates. Its comparisons look at parts of a date, whether the whole thing (a "date"),
	/// just its day of week or month, or other rules.
	/// It uses the ConditionOperator to define its own list of operator types that do not directly correspond
	/// to those used by ConditionExpression.
	/// It uses the ConditionDateElements to determine the date elements to evaluate.
	/// </summary>
	[DifferenceDetector(typeof(EntityDifferenceDetector))]
	[SimilarityDetector(typeof(EntitySimilarityDetector))]
	[JsonObject(MemberSerialization.OptIn)]
	public class ConditionDateExpression: ConditionExpression
	{
		#region Constructor
		public ConditionDateExpression()
		:this(null, ConditionDateElements.UNKNOWN, ConditionOperator.UNKNOWN, new List<string>(), ConditionDateValueSource.DEFINITION)
		{
		}

		public ConditionDateExpression(string conditionVariable, ConditionDateElements conditionDateElements, ConditionOperator conditionOperator, string conditionValue, ConditionDateValueSource conditionDateValueSource)
		:this(conditionVariable, conditionDateElements, conditionOperator, new List<string>{ conditionValue }, conditionDateValueSource)
		{
		}

		public ConditionDateExpression(string	 conditionVariable, ConditionDateElements dateElements, ConditionOperator conditionOperator, List<string> conditionValues, ConditionDateValueSource conditionDateValueSource)
			:base(conditionVariable, conditionOperator, conditionValues)
		{
			this.DateElements	= dateElements;
			this.ValueSource	= conditionDateValueSource;
		}
		#endregion
		#region Properties
		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public	ConditionDateElements			DateElements							{ get; set; }

		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public	ConditionDateValueSource		ValueSource								{ get; set; }

		#endregion
		#region Methods
		/// <summary>
		/// Builds a list of all Definition Names found in this condition.
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		public override void	ScanDefinitions(UniqueDefinitionNames foundNames)
		{
			base.ScanDefinitions(foundNames);
			if ((this.ValueSource == ConditionDateValueSource.DEFINITION) && (this.ConditionValues != null))
				foreach (var value in this.ConditionValues)
					foundNames.Add(value, this);

		}

		/// <summary>
		/// Determines if the condition evaluates as true or false using data supplied by
		/// definitions found in the Resolver.
		/// </summary>
		/// <param name="resolver"></param>
		/// <returns></returns>
		public override bool Evaluate(DefinitionResolver resolver)
		{
			var leftOperand		= ApplyDateElement(resolver.GetValue(this.ConditionVariable));
			var rightOperands	= this.ConditionValues.Select
								(	(cv) => this.ValueSource == ConditionDateValueSource.DEFINITION
											?	ApplyDateElement(resolver.GetValue(cv))
											:	ApplyDateElement(cv)
								);

			switch (this.ConditionOperator)
			{
				case ConditionOperator.DATEON:
					return ComparerEvaluate(leftOperand, ConditionOperator.IS, rightOperands);
				case ConditionOperator.DATENOTON:
					return ComparerEvaluate(leftOperand, ConditionOperator.ISNOT, rightOperands);
				case ConditionOperator.DATEBEFORE:
					return ComparerEvaluate(leftOperand, ConditionOperator.LESSTHAN, rightOperands);
				case ConditionOperator.DATEONORBEFORE:
					return ComparerEvaluate(leftOperand, ConditionOperator.LESSTHANOREQUALTO, rightOperands);
				case ConditionOperator.DATEAFTER:
					return ComparerEvaluate(leftOperand, ConditionOperator.GREATERTHAN, rightOperands);
				case ConditionOperator.DATEONORAFTER:
					return ComparerEvaluate(leftOperand, ConditionOperator.GREATERTHANOREQUALTO, rightOperands);
			}
			throw new ConditionEvaluationException(this, "Invalid Operator.");
		}

		/// <summary>
		/// Returns a DateTime based on the string and DateElements property rule.
		/// </summary>
		/// <param name="text"></param>
		/// <returns></returns>
		protected IComparable ApplyDateElement(string text)
		{
			if(text.IsDateTime(false))	return ApplyDateElement(text.ToDateTime());
			if(text.IsNumber())		return ApplyDateElement(double.Parse(text));

			switch (this.DateElements)
			{
				case ConditionDateElements.DAYINMONTH:				return text.ToDayOfMonth();
				case ConditionDateElements.DAYOFWEEK:				return Convert.ToInt32(text.ToDayOfWeek());
				case ConditionDateElements.MONTH:					return text.ToMonth();
				case ConditionDateElements.MONTHDAY:				return text.ToMonthDate();
				case ConditionDateElements.MONTHYEAR:				return text.ToMonthYear();
			}
			throw new FormatException($"Can not convert string '{text}' into a {this.DateElements.ToString()}.");
		}

		protected IComparable ApplyDateElement(DateTime dt)
		{
			switch(this.DateElements)
			{
				case ConditionDateElements.DATE:					return new DateTime(dt.Year, dt.Month, dt.Day);
				case ConditionDateElements.DAYINMONTH:				return dt.Day;
				case ConditionDateElements.DAYOFWEEK:				return Convert.ToInt32(dt.DayOfWeek);
				case ConditionDateElements.MONTH:					return dt.Month;
				case ConditionDateElements.MONTHDAY:				return dt.Month * 100 + dt.Day;
				case ConditionDateElements.MONTHYEAR:				return dt.Year  *  12 + dt.Month;
				default:	throw new InvalidOperationException($"DateElements {this.DateElements.ToString()} is not recognized.");
			}
		}

		protected IComparable ApplyDateElement(double n)
		{
			switch(this.DateElements)
			{
				case ConditionDateElements.DAYINMONTH:			if(n.IsInteger() && n >=  1 && n <= 31)	return n;	break;
				case ConditionDateElements.DAYOFWEEK:			if(n.IsInteger() && n >=  0 && n <=  6)	return n;	break;
				case ConditionDateElements.MONTH:				if(n.IsInteger() && n >=  1 && n <= 12)	return n;	break;
			}
			throw new FormatException($"The numeric value {n.ToString()} can not be converted to a {this.DateElements.ToString()}.");
		}


		protected IComparable ApplyDateElement(Value value)
		{
			switch(value.DataType)
			{
				case DataType.Date:		return ApplyDateElement((DateTime)value.Data);
				case DataType.Number:	return ApplyDateElement((double)value.Data);
				case DataType.String:	return ApplyDateElement((string)value.Data);
				default:				throw new InvalidCastException($"A value of type {value.DataType.ToString()} can not be converted into a date.");
			}
		}
		#endregion
		#region IEquatable
		public bool Equals(ConditionDateExpression other)
		{
			return	base.Equals(other) &&
						this.DateElements.Equals(other.DateElements) &&
						this.ValueSource == other.ValueSource;
		}
		#endregion
	}
}
