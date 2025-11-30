using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// Framework for Difference Detectors on simple values (primitives and similar).
	/// </summary>
	abstract public class BaseValueDifferenceDetector<T> : IValueDifferenceDetector
	{

		/// <summary>
		/// Create the correct type of DifferenceResult object 
		/// </summary>
		/// <param name="cleanedOrig"></param>
		/// <param name="cleanedRev"></param>
		/// <param name="differenceType"></param>
		/// <returns>A DifferenceResult that applies to this DifferenceDetector.</returns>
		abstract protected IDifferenceResult CreateDifferenceResult(T cleanedOrig, T cleanedRev, 
			DifferenceType differenceType, object originalValue, object revisionValue);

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

		/// <summary>
		/// Determines if the two values are identical or not.
		/// </summary>
		/// <param name="cleanedOrig"></param>
		/// <param name="cleanedRev"></param>
		/// <returns></returns>
		protected virtual bool Identical(T cleanedOrig, T cleanedRev)
		{
			return cleanedOrig.Equals(cleanedRev);
		}

		/// <summary>
		/// When both values exist (are not null), use this to add
		/// differences to diffResults.
		/// </summary>
		/// <remarks>
		/// <para>This class uses Identical. If not, it adds one Changed DifferenceResult.</para>
		/// </remarks>
		/// <param name="cleanedOrig"></param>
		/// <param name="cleanedRev"></param>
		/// <param name="diffResults"></param>
		protected virtual void CheckForDifferences(T cleanedOrig, T cleanedRev, 
			List<IDifferenceResult> diffResults, bool includeNoChange,
			IEntitySourceMakerFactory factory, object originalValue, object revisionValue)
		{
			if (!Identical(cleanedOrig, cleanedRev))
				diffResults.Add(CreateDifferenceResult(cleanedOrig, cleanedRev, DifferenceType.Changed, originalValue, revisionValue));
		}

		/// <summary>
		/// Adds the DifferenceResults found after comparing original and revision values.
		/// </summary>
		/// <param name="originalValue"></param>
		/// <param name="revisionValue"></param>
		/// <param name="includeNoChange">When true, if there are no differences,
		/// always add a DifferenceResult that indicates it.</param>
		/// <param name="factory">To create EntitySources on child entities.</param>
		/// <returns>A list of 0 or more differences. If IncludeNoChangeInProperties is true,
		/// <returns>A list of 0 or more DiffResutls. If includeNoChange is true,
		/// and there were no changes, there should be an item reflecting NoChange.</returns>
		public List<IDifferenceResult> Differences(
			object originalValue, object revisionValue, bool includeNoChange,
			IEntitySourceMakerFactory factory)
		{
			T defaultValue = DefaultValue();
			T cleanedOrig = originalValue != null ? CleanupValue(originalValue) : defaultValue;
			T cleanedRev = revisionValue != null ? CleanupValue(revisionValue) : defaultValue;
			List<IDifferenceResult>diffResults = new List<IDifferenceResult>();
			if ((originalValue == null) || (revisionValue == null))
			{
				if (originalValue != null)
					diffResults.Add(CreateDifferenceResult(cleanedOrig, cleanedRev, DifferenceType.Removed, originalValue, revisionValue));
				else if (revisionValue != null)
					diffResults.Add(CreateDifferenceResult(cleanedOrig, cleanedRev, DifferenceType.Added, originalValue, revisionValue));
			}
			else
			{
				CheckForDifferences(cleanedOrig, cleanedRev, diffResults, includeNoChange, factory, originalValue, revisionValue);
			}
			if (diffResults.Count == 0 && includeNoChange)
			{
				diffResults.Add(CreateDifferenceResult(cleanedOrig, cleanedRev, 
					(originalValue != null) || (revisionValue != null) ?
					DifferenceType.Unchanged : DifferenceType.Null, originalValue, revisionValue));
			}
			return diffResults;
		}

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
		public virtual object PrepareValue(object value)
		{
			return value != null ? CleanupValue(value) : DefaultValue();
		}
	}
}
