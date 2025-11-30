using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.EntityStateIncludesProperty;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.IncludeProperties;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// EntityDifferenceDetector for Question class.
	/// Selects property DifferenceDetectors based on Question.QuestionType.
	/// </summary>
	public class QuestionEntityDifferenceDetector : EntityDifferenceDetector
	{
		protected override IEntityStateIncludesProperty CreateEntityStateIncludesProperty()
		{
			return new QuestionIncludesProperty();
		}
	}
}
