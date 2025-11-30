using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// Difference Detectors for simple values, like primitives.
	/// </summary>
	public interface IValueDifferenceDetector : IDifferenceDetector
	{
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
