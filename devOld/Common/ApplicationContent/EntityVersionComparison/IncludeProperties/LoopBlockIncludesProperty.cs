using Eliza.Nova.Common.EntityVersionComparison.EntityStateIncludesProperty;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.IncludeProperties
{
	public class LoopBlockIncludesProperty : 
		BaseEntityStateIncludesProperty<LoopBlock, LoopType>
	{
		protected override string GetPropertyNameWithValue()
		{
			return nameof(LoopBlock.LoopType);
		}

		protected override void Prepare()
		{
			Register(LoopType.CountBased, nameof(LoopBlock.LoopCount));
			Register(LoopType.TimeBased, nameof(LoopBlock.LoopTime));
		}
	}
}
