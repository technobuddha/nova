using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// For strings that have the name of definitions.
	/// </summary>
	public class DefinitionNameDifferenceDetector : EnumeratedStringDifferenceDetector
	{
		protected override IDifferenceResult CreateDifferenceResult(string cleanedOrig, string cleanedRev, DifferenceType differenceType,
			object originalValue, object revisionValue)
		{
			return new TypeCustomizableDifferenceResult<string>(cleanedOrig, cleanedRev, differenceType, "Value.Definition.Name");
		}
	}
}
