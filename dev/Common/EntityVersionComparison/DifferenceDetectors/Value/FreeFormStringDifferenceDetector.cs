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
	/// Use with values that are strings from a fixed list.
	/// </summary>
	/// <remarks>
	/// <para>So long as the strings are different numbers, a difference is detected.</para>
	/// </remarks>
	public class FreeFormStringDifferenceDetector : BaseValueDifferenceDetector<string>
	{

		protected override string CleanupValue(object value)
		{
			return value.ToString();
		}

		protected override void CheckForDifferences(string cleanedOrig, string cleanedRev, 
			List<IDifferenceResult> diffResults, bool includeNoChange, IEntitySourceMakerFactory factory, object originalValue, object revisionValue)
		{
			FreeFormStringDifferenceResult diffResult = null;
			if (cleanedOrig.Length == 0)
			{
				if (cleanedRev.Length > 0)
					diffResult = (FreeFormStringDifferenceResult)CreateDifferenceResult(cleanedOrig, cleanedRev, DifferenceType.Added, originalValue, revisionValue);
			}
			else if (cleanedRev.Length == 0)
			{
				diffResult = (FreeFormStringDifferenceResult)CreateDifferenceResult(cleanedOrig, cleanedRev, DifferenceType.Removed, originalValue, revisionValue);
			}
			else if (cleanedOrig != cleanedRev)
			{
				DiffMatchPatch.diff_match_patch dmp = new DiffMatchPatch.diff_match_patch();
				List<DiffMatchPatch.Diff> diffs = dmp.diff_main(cleanedOrig, cleanedRev, true);
				if (diffs.Count > 0)
				{
					diffResult = new FreeFormStringDifferenceResult(cleanedOrig, cleanedRev, DifferenceType.Changed);
					int index = 0;
					foreach (DiffMatchPatch.Diff diff in diffs)
					{
						switch (diff.operation)
						{
							case DiffMatchPatch.Operation.INSERT:
								diffResult.Addition(diff.text);
								break;
							case DiffMatchPatch.Operation.DELETE:
								diffResult.Deletion(diff.text);
								break;
							case DiffMatchPatch.Operation.EQUAL:
								diffResult.NoChange(diff.text);
								break;
						}
						index += diff.text.Length;
					}
				}
			}
			if (diffResult != null)
				diffResults.Add(diffResult);
		}

		protected override IDifferenceResult CreateDifferenceResult(string cleanedOrig, string cleanedRev, DifferenceType differenceType,
			object originalValue, object revisionValue)
		{
			FreeFormStringDifferenceResult diffResult = null;
			switch (differenceType)
			{
				case DifferenceType.Added:

					diffResult = new FreeFormStringDifferenceResult(cleanedOrig, cleanedRev, DifferenceType.Added);
					diffResult.Addition(cleanedRev);
					break;
				case DifferenceType.Removed:
					diffResult = new FreeFormStringDifferenceResult(cleanedOrig, cleanedRev, DifferenceType.Removed);
					diffResult.Deletion(cleanedOrig);
					break;
				default:
					diffResult = new FreeFormStringDifferenceResult(cleanedOrig, cleanedRev, differenceType);
					break;
			}
			return diffResult;
		}

		protected override string DefaultValue()
		{
			return String.Empty;
		}
	}
}
