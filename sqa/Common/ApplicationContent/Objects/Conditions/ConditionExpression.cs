using System;
using System.Collections.Generic;
using System.Linq;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Conditions
{
	[DifferenceDetector(typeof(ConditionExpressionEntityDifferenceDetector))]
	[SimilarityDetector(typeof(ConditionExpressionEntitySimilarityDetector))]
	[JsonObject(MemberSerialization.OptIn)]
	public class ConditionExpression: Condition, IEquatable<ConditionExpression>
	{
		#region Constructor
		public ConditionExpression()
		:this(null, ConditionOperator.UNKNOWN, new List<string>())
		{
		}

		public ConditionExpression(string conditionVariable, ConditionOperator conditionOperator)
		:this(conditionVariable, conditionOperator, new List<string>())
		{
		}

		public ConditionExpression(string conditionVariable, ConditionOperator conditionOperator, string conditionValue)
		:this(conditionVariable, conditionOperator, new List<string>{ conditionValue })
		{
		}

		public ConditionExpression(string	 conditionVariable, ConditionOperator conditionOperator, List<string> conditionValues)
			:base()
		{
			this.ConditionVariable		= conditionVariable;
			this.ConditionOperator		= conditionOperator;
			this.ConditionValues		= conditionValues;
		}
		#endregion
		#region Properties
		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public	string						ConditionVariable							{ get; set; }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public	ConditionOperator			ConditionOperator							{ get; set; }

		[DifferenceDetector(typeof(EnumerableOfTDifferenceDetector<string>))] [SimilarityDetector(typeof(EnumerableOfTSimilarityDetector<string>))]
		[JsonProperty]
		public	List<string>				ConditionValues								{ get; set; }
		#endregion
		#region Methods

		public string GetFormattedValue(string value)
		{
			//Check if numeric and if so then don't use quotes
			double doubleVal;
			string v = double.TryParse(value, out doubleVal) ? value : String.Format("'{0}'", value);

			return v;
		}
		/// <summary>
		/// Builds a list of all Definition Names found in this condition.
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		public override void ScanDefinitions(UniqueDefinitionNames foundNames)
		{
			foundNames.Add(this.ConditionVariable, this);
		}
		/// <summary>
		/// Determines if the condition evaluates as true or false using data supplied by 
		/// definitions found in the Resolver.
		/// </summary>
		/// <param name="resolver"></param>
		/// <returns></returns>
		public override bool Evaluate(DefinitionResolver resolver)
		{
			var leftOperand = resolver.GetValue(this.ConditionVariable);
			switch (this.ConditionOperator)
			{
				case ConditionOperator.ISOPEN:
					return leftOperand.AsBoolean() == true;
				case ConditionOperator.ISCLOSED:
					return leftOperand.AsBoolean() == false;
				case ConditionOperator.EMPTY:
					return leftOperand.IsEmpty;
				case ConditionOperator.NOTEMPTY:
					return !leftOperand.IsEmpty;
				default:
					return ComparerEvaluate(leftOperand, this.ConditionOperator, this.ConditionValues);
			}
		}

		protected bool ComparerEvaluate(IComparable leftOperand, ConditionOperator op, IEnumerable<IComparable> rightOperands)
		{
			IComparable firstFromRight = null;
			foreach (var item in rightOperands)
			{
				firstFromRight = item;
				break;
			}
			switch (op)
			{
				case ConditionOperator.IS:
					return rightOperands.Any((ro) => leftOperand.Equals(ro));
				case ConditionOperator.ISNOT:
					return !leftOperand.Equals(firstFromRight);
				case ConditionOperator.LESSTHAN:
					return leftOperand.CompareTo(firstFromRight) < 0;
				case ConditionOperator.LESSTHANOREQUALTO:
					return leftOperand.CompareTo(firstFromRight) <= 0;
				case ConditionOperator.GREATERTHAN:
					return leftOperand.CompareTo(firstFromRight) > 0;
				case ConditionOperator.GREATERTHANOREQUALTO:
					return leftOperand.CompareTo(firstFromRight) >= 0;
			}
			throw new InvalidOperationException();
		}
		#endregion
		#region IEquatable
		public bool Equals(ConditionExpression other)
		{
			return	(base.Equals(other)																													) &&
					(this.ConditionVariable		== null ? other.ConditionVariable	== null	:this.ConditionVariable.Equals(other.ConditionVariable)		) &&
					(this.ConditionOperator.Equals(other.ConditionOperator)																				) &&
					(this.ConditionValues		== null ? other.ConditionValues		== null :this.ConditionValues.EqualsList(other.ConditionValues)		);
		}
		#endregion
	}
}
