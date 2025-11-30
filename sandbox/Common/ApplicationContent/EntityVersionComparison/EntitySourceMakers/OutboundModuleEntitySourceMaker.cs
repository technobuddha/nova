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
	/// Used by the OutboundModule.
	/// </summary>
	public class OutboundModuleEntitySourceMaker : ComponentModuleEntitySourceMaker
	{
		public const string AnsweringMachineNameContainerName = "Answering Machine";
		protected override void SupplyModuleChildContainers(Module module, List<ITreeNodeContainer> list)
		{
			base.SupplyModuleChildContainers(module, list);
			OutboundModule outboundModule = module as OutboundModule;
			if (outboundModule != null)
			{
				LanguageComponentsToList(module, AnsweringMachineNameContainerName, outboundModule.AnsweringMachine, list);
			}
		}
	}
}
