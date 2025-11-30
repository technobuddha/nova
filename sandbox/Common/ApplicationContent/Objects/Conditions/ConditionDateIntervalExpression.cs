using System;
using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Conditions
{
	/// <summary>
	/// A ConditionDateIntervalExpression is a variation of ConditionExpression that is built around
	/// comparing two dates, found in ConditionVariable and ConditionValues[0], to a number of days.
	/// It uses the ConditionOperator to define its own list of operator types that do not directly correspond
	/// to those used by ConditionExpression. They are: IS, ATLEAST, and WITHIN.
	/// It uses the ConditionDateRelationOperator to determine how the two dates relate to each other.
	/// </summary>
	/// <remarks>
	/// <para>Some examples:</para>
	/// <para>IF NextAppointmentDate IS 10 days AFTER SystemDate</para>
	/// <para>IF NextAppointmentDate IS AT LEAST 10 days AFTER SystemDate</para>
	/// <para>IF LastAppointmentDate IS WITHIN 60 days BEFORE NextAppointmentDate</para>
	/// </remarks>
	[DifferenceDetector(typeof(EntityDifferenceDetector))]
	[SimilarityDetector(typeof(EntitySimilarityDetector))]
	[JsonObject(MemberSerialization.OptIn)]
	public class ConditionDateIntervalExpression: ConditionExpression
	{
		const int DefaultNumberOfDays = 1;

		#region Constructor
		public ConditionDateIntervalExpression()
		:this(null, ConditionOperator.UNKNOWN, ConditionDateRelationOperator.BEFORE, DefaultNumberOfDays, null)
		{
		}

		public ConditionDateIntervalExpression(string conditionVariable, ConditionOperator conditionOperator)
		:this(conditionVariable, conditionOperator, ConditionDateRelationOperator.BEFORE, DefaultNumberOfDays, null)
		{
		}

		public ConditionDateIntervalExpression(string	 conditionVariable, ConditionOperator conditionOperator, 
			ConditionDateRelationOperator relationOperator,
			int numberOfDays, string conditionValue)
			:base(conditionVariable, conditionOperator, 
				 !String.IsNullOrWhiteSpace(conditionValue) ? new List<string> { conditionValue } : new List<string>())
		{
			this.RelationOperator = relationOperator;
			this.NumberOfDays = numberOfDays;
		}
		#endregion

		#region Properties
		/// <summary>
		/// Determines how the two dates in ConditionVariable and ConditionValues[0]
		/// relate to each other.
		/// </summary>
		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public ConditionDateRelationOperator RelationOperator							{ get; set; }

		/// <summary>
		/// The absolute value of the difference between the two dates is compared to this number
		/// based on the ConditionOperator.
		/// </summary>
		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public int NumberOfDays								{ get; set; }

		/// <summary>
		/// Determines which parts of the date are used to determine the value to compare.
		/// </summary>
		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public ConditionIntervalDateElements DateElements { get; set; }

		#endregion

		#region Methods

		/// <summary>
		/// Determines if the condition evaluates as true or false using data supplied by
		/// definitions found in the Resolver.
		/// </summary>
		/// <param name="resolver"></param>
		/// <returns></returns>
		public override bool Evaluate(DefinitionResolver resolver)
		{
			if (this.ConditionValues.Count == 0)
				throw new ConditionEvaluationException(this, "Requires at least one Value.");

			var leftOperand		= resolver.GetValue(this.ConditionVariable).AsDateTime(resolver.CultureInfo);
			var rightOperand	= resolver.GetValue(this.ConditionValues[0]).AsDateTime(resolver.CultureInfo);

			switch (this.DateElements)
			{
				case ConditionIntervalDateElements.DATE:
					return EvaluateMDY(leftOperand, rightOperand);

				case ConditionIntervalDateElements.DATEWITHOUTYEAR:
					return EvaluateWithoutYear(leftOperand, rightOperand);
			}

			throw new ConditionEvaluationException(this, "Invalid Operator.");
		}

		/// <summary>
		/// Evaluate the condition based on the full value - month day and year - of the dates
		/// </summary>
		/// <param name="leftOperand">The date value to evaluate</param>
		/// <param name="rightOperand">The date value to compare it to</param>
		/// <returns>True if the condition is true for the date values, else false</returns>
		protected bool EvaluateMDY(DateTime leftOperand, DateTime rightOperand)
		{
			try
			{
				// compute the difference as predicate - value, e.g. right hand - left hand
				int difference = (rightOperand - leftOperand).Days;

				// compare the direction of the relation to the sign of the difference
				// return false if they conflict
				if (this.RelationOperator == ConditionDateRelationOperator.BEFORE && difference < 0)
					return false;
				if (this.RelationOperator == ConditionDateRelationOperator.AFTER && difference > 0)
					return false;

				// see if the difference is in range for the expression
				return IsIntervalInRange(difference);
			}
			catch
			{
				throw;
			}
		}

		/// <summary>
		/// Evaluate the condition based on just the month and day parts of the dates
		/// The dates may need to be normalized so that they are in the correct order within a single year cycle
		/// </summary>
		/// <param name="leftOperand">The date value to evaluate</param>
		/// <param name="rightOperand">The date value to compare it to</param>
		/// <returns></returns>
		protected bool EvaluateWithoutYear(DateTime leftOperand, DateTime rightOperand)
		{
			// precondition - comparison without year cannot have
			// condition operator DATEINTERVALISATLEAST
			if (this.ConditionOperator == ConditionOperator.DATEINTERVALISATLEAST)
				throw new ConditionEvaluationException(this, "Operator not supported.");

			// see how many days were in the predicate year
			int daysInYear = DateTime.IsLeapYear(rightOperand.Year) ? 366 : 365;

			// normalize the subject value to the same year as the predicate
			leftOperand = new DateTime(rightOperand.Year, leftOperand.Month, leftOperand.Day);

			int difference = 0;

			// calculate the difference between the dates based on the sense of the relation
			if (this.RelationOperator == ConditionDateRelationOperator.BEFORE ||
				this.RelationOperator == ConditionDateRelationOperator.BEFOREORAFTER)
			{
				// if we are checking to see if the value is before / before or after the
				// predicate and the value is GT the predicate, add the number of days in the
				// year to the predicate to 'wrap' it around the year cycle past the value
				DateTime finalRightOperand =
				(leftOperand.DayOfYear > rightOperand.DayOfYear) ?
					rightOperand.AddDays(daysInYear) : 
					rightOperand;


				// calculate the difference as predicate - value
				difference = (finalRightOperand - leftOperand).Days;

				// if the value is in range, return TRUE immediately
				// if it is not, do not return - continue on
				if (IsIntervalInRange(difference))
				{
					return true;
				}
			}

			if (this.RelationOperator == ConditionDateRelationOperator.AFTER ||
				this.RelationOperator == ConditionDateRelationOperator.BEFOREORAFTER)
			{
				// if we are checking to see if the value is after / before or after the
				// predicate and the predicate is GT the value, add the number of days in
				// the year to the value to 'wrap' it around the year cycle past the predicate
				DateTime finalLeftOperand =
				(rightOperand.DayOfYear > leftOperand.DayOfYear) ?
					leftOperand.AddDays(daysInYear) : 
					leftOperand;
				

				// calculate the difference as value - predicate
				difference = (finalLeftOperand - rightOperand).Days;

				// see if the difference is in range for the expression
				return IsIntervalInRange(difference);
			}

			// we can fall through to here if the relation is BEFORE and 
			// the difference between the dates is not in range.  return false.
			return false;
		}

		/// <summary>
		/// Date interval expressions contain two dates and a 'number of days' value.
		/// Get the difference between the two dates and evaluate whether that difference
		/// is within range of the number of days, based on the sense of the condition operator 
		/// </summary>
		/// <returns>True if the expression is true in the context of the application and user, else false</returns>
		protected bool IsIntervalInRange(int interval)
		{
			// get the absolute value of the interval
			interval = Math.Abs(interval);

			// evaluate the difference between the DateTimes based on the
			// sense of the condition operator
			switch (this.ConditionOperator)
			{
				case ConditionOperator.DATEINTERVALIS:
					return interval == this.NumberOfDays;
				case ConditionOperator.DATEINTERVALISATLEAST:
					return interval >= this.NumberOfDays;
				case ConditionOperator.DATEINTERVALISWITHIN:
					return interval <= this.NumberOfDays;
			}
			throw new ConditionEvaluationException(this, "Invalid Operator.");
		}

		#region IEquatable
	  public bool Equals(ConditionDateIntervalExpression other)
		{
			return	base.Equals(other) &&
						this.RelationOperator.Equals(other.RelationOperator) &&
						this.NumberOfDays == other.NumberOfDays &&
						this.DateElements == other.DateElements;
		}
#endregion
#endregion

	}
}
