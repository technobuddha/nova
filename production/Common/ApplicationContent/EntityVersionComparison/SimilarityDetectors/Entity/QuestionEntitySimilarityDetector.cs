using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.EntityStateIncludesProperty;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.IncludeProperties;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// EntitySimilarityDetector for Question class.
	/// Selects property SimilarityDetectors based on Question.LoopType.
	/// </summary>
	public class QuestionEntitySimilarityDetector : EntitySimilarityDetector
	{
#if false
		public QuestionEntitySimilarityDetector(string entityName) : base(entityName)
		{

		}
#endif
		protected override IEntityStateIncludesProperty CreateEntityStateIncludesProperty()
		{
			return new QuestionIncludesProperty();
		}
	}
}
