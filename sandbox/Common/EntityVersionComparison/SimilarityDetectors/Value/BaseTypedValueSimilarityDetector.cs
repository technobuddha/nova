using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// Strongly typed property similarity detector.
	/// </summary>
	/// <remarks>
	/// <para>Implement SimilarityRatingWithCorrectTypes to determine a rating.</para>
	/// </remarks>
	/// <typeparam name="T">The data type expected for the property.</typeparam>
	public abstract class BaseTypedValueSimilarityDetector<T> : BaseValueSimilarityDetector
	{

		/// <summary>
		/// Evaluates two values against each other based on rules supplied
		/// for the data type. It returns a rating of 0 to 100 to determine how
		/// similar they are. 0 means no match. 100 means a perfect match.
		/// </summary>
		/// <remarks>
		/// <para>If value types supplied are not supported, this returns a 0.</para>
		/// <para>If the values are both null, this returns 100.</para>
		/// <para>If one of the values are null, this returns 0.</para>
		/// <para>It defers the work for values of the correct type to SimilarityRatingWithCorrectTypes.</para>
		/// </remarks>
		/// <param name="value1"></param>
		/// <param name="value2"></param>
		/// <returns>A rating from 0 (no match) to 100 (perfect match).
		/// Data types that are not recognized always return 0.</returns>
		public override int SimilarityRating(object value1, object value2, 
			IEntitySourceMakerFactory factory)
		{
			if ((value1 == null) && (value2 == null))
				return EntitySimilarityAlgorithm.ExactMatch;
			if ((value1 == null) || (value2 == null))
				return EntitySimilarityAlgorithm.NoMatch;

			T defaultValue = DefaultValue();
			T cleanedOrig = value1 != null ? CleanupValue(value1) : defaultValue;
			T cleanedRev = value2 != null ? CleanupValue(value2) : defaultValue;

			return SimilarityRatingWithCorrectTypes(cleanedOrig, cleanedRev);
		}

		abstract public int SimilarityRatingWithCorrectTypes(T value1, T value2);

		/// <summary>
		/// Evaluates the value and returns a cleaned up version.
		/// </summary>
		/// <remarks>
		/// <para>When null, it returns </para>
		/// </remarks>
		/// <param name="value"></param>
		/// <returns>
		/// <para>Null - Return null or a value that represents null.</para>
		/// <para>Expected type - Return it. If needed, clean its value up
		/// like trimming spaces.</para>
		/// <para>Compatible type - Convert then return it. If needed, clean up its value.</para>
		/// <para>Anything else - through ArgumentException.</para>
		/// </returns>
		public override object PrepareValue(object value)
		{
			return value != null ? CleanupValue(value) : DefaultValue();
		}

		/// <summary>
		/// Ensures the value is valid for the given type.
		/// </summary>
		/// <param name="value">It will never be passed null.</param>
		/// <returns></returns>
		abstract protected T CleanupValue(object value);

		/// <summary>
		/// Returns a value that represents the default value for this type.
		/// Used in place of null.
		/// </summary>
		/// <returns></returns>
		abstract protected T DefaultValue();

	}

}
