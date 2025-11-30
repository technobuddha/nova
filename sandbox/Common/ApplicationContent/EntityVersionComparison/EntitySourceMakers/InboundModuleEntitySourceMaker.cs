using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers
{
	/// <summary>
	/// Used by the InboundModule.
	/// </summary>
	public class InboundModuleEntitySourceMaker : ComponentModuleEntitySourceMaker
	{
		public const string EndOfCampaignNameContainerName = "End of campaign";
		protected override void SupplyModuleChildContainers(Module module, List<ITreeNodeContainer> list)
		{
			base.SupplyModuleChildContainers(module, list);
			InboundModule inboundModule = module as InboundModule;
			if (inboundModule != null)
			{
				LanguageComponentsToList(module, EndOfCampaignNameContainerName, inboundModule.EndOfCampaignMessage, list);
			}
		}
	}
}
