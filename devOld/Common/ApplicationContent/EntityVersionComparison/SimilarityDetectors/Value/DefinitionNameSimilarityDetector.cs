using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// Similarity detector for Definition properties.
	/// </summary>
	public class DefinitionNameSimilarityDetector : EnumeratedStringSimilarityDetector
	{
		public DefinitionNameSimilarityDetector(): base()
		{
			CaseInsensitive = true;
			Trim = true;
		}
	}
}
