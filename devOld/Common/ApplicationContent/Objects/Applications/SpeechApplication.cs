using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Applications
{
	[JsonObject(MemberSerialization.OptIn)]
	public class SpeechApplication : FlowApplication
	{
		#region Constructors

		public SpeechApplication() : this(null)
		{

		}
		[JsonConstructor]
		public SpeechApplication(IModuleResolver moduleResolver = null)
		:this(null, null, moduleResolver)
		{
		}

		public SpeechApplication(string applicationName, string applicationDescription, IModuleResolver moduleResolver)
		:base(applicationName, applicationDescription, moduleResolver)
		{
			this.Outbound					= new ModuleReference<OutboundModule>(ModuleResolver);
			this.Inbound					= new ModuleReference<InboundModule>(ModuleResolver);
			this.Modules					= new List<ModuleReference<SpeechModule>>();
			this.VoiceTalents				= new List<string>();
		}
		#endregion
		#region Properties
		//NOTE: EntityVersionComparison ignores Modules in the Application class. Instead, it uses CompleteApplication to gather both app and its modules
		[JsonProperty]
		public	ModuleReference<OutboundModule>					Outbound					{ get; set; }

		//NOTE: EntityVersionComparison ignores Modules in the Application class. Instead, it uses CompleteApplication to gather both app and its modules
		[JsonProperty]
		public	ModuleReference<InboundModule>					Inbound						{ get; set; }

		//NOTE: EntityVersionComparison ignores Modules in the Application class. Instead, it uses CompleteApplication to gather both app and its modules
		[JsonProperty]
		public	List<ModuleReference<SpeechModule>>				Modules						{ get; set; }

		[DifferenceDetector(typeof(EnumerableOfTDifferenceDetector<string>))]
		[JsonProperty(ItemTypeNameHandling=TypeNameHandling.None)]
		public List<string>										VoiceTalents				{ get; set; }

		[JsonIgnore]
		public override string									ModuleType					{ get { return "speechModule"; } }

		[JsonIgnore]
		public override string									ApplicationType				{ get { return "speechApplication"; } }

		[JsonIgnore]
		public bool												HasOutbound					{ get { return this.Outbound != null && this.Outbound.Module.Components != null && this.Outbound.Module.Components.Count > 0; } }

		[JsonIgnore]
		public bool												HasInbound					{ get { return this.Inbound	 != null && this.Inbound.Module.Components  != null && this.Inbound.Module.Components.Count  > 0; } }

		//NOTE: EntityVersionComparison ignores Modules in the Application class. Instead, it uses CompleteApplication to gather both app and its modules
		[JsonIgnore]
		public	override IList<IModuleReference>				AllModules
		{
			get
			{
				IList<IModuleReference>	list	= new List<IModuleReference>();

				list.Add(this.Flow);
				list.Add(this.Outbound);
				list.Add(this.Inbound);
				foreach(IModuleReference module in this.Modules) list.Add(module);
				return list;
			}
		}
		#endregion
		#region Methods
		public override bool ModuleDeleted(int moduleId)
		{
			// cannot delete Flow, Inbound or Outbound
			for (int i = 0; i < this.Modules.Count; i++)
			{
				if (this.Modules[i].Reference == moduleId)
				{
					this.Modules.RemoveAt(i);
					return true;
				}
			}
			return false;
		}

		public override void Mark()
		{
			base.Mark();
			this.Inbound.Module.Mark(this);
			this.Outbound.Module.Mark(this);

			foreach(ModuleReference<SpeechModule> module in this.Modules)
			{
				module.Module.Mark(this);
			}
		}

		public override void Unmark()
		{
			base.Unmark();
			this.Inbound.Module.Unmark(this);
			this.Outbound.Module.Unmark(this);

			foreach(ModuleReference<SpeechModule> module in this.Modules)
			{
				module.Module.Unmark(this);
			}
		}

		public override void Unbind()
		{
			base.Unbind();
			this.Inbound.Module.Unbind(this);
			this.Outbound.Module.Unbind(this);

			foreach(ModuleReference<SpeechModule> module in this.Modules)
			{
				module.Module.Unbind(this);
			}
		}

#endregion
		#region IEquatable
		public bool Equals(SpeechApplication other)
		{
			return other != null && other is SpeechApplication && base.Equals(other) &&
				(this.Outbound					== null ? other.Outbound				== null : this.Outbound.Equals(other.Outbound)										) &&
				(this.Inbound					== null ? other.Inbound					== null : this.Inbound.Equals(other.Inbound)										) &&
				(this.Modules					== null ? other.Modules					== null : this.Modules.EqualsList(other.Modules)									) &&
				(this.VoiceTalents				== null ? other.VoiceTalents			== null : this.VoiceTalents.EqualsList(other.VoiceTalents)							);
		}
		#endregion
	}
}
