using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// For similarity detectors on properties. Classes
	/// are usually based on a specific data type.
	/// </summary>
	public interface IValueSimilarityDetector : ISimilarityDetector
	{
		/// <summary>
		/// Evaluates two values against each other based on rules supplied
		/// for the data type. It returns a rating of 0 to 100 to determine how
		/// similar they are. 0 means no match. 100 means a perfect match.
		/// </summary>
		/// <remarks>
		/// <para>If entities supplied are not supported, this returns a 0.</para>
		/// </remarks>
		/// <param name="value1"></param>
		/// <param name="value2"></param>
		/// <returns>A rating from 0 (no match) to 100 (perfect match).
		/// Data types that are not recognized always return 0.</returns>
		int SimilarityRating(object value1, object value2, IEntitySourceMakerFactory factory);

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
		object PrepareValue(object value);

	}
}
