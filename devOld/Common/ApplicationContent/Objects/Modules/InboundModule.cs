using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Newtonsoft.Json;
using LanguageCode = System.String;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	[EntitySourceMaker(typeof(InboundModuleEntitySourceMaker))]
	[JsonObject(MemberSerialization.OptIn)]
	public class InboundModule : VoiceModule
	{
		#region Constructors
		public InboundModule()
			: this(DefaultName, null)
		{
		}
		public InboundModule(int? moduleId = null)
			:this(DefaultName, moduleId)
		{
		}

		public InboundModule(int? moduleId, int? applicationID)
			:this(DefaultName, moduleId, applicationID)
		{
		}

		public InboundModule(string moduleName, int? moduleId, int? applicationID = null)
			:base(moduleName, moduleId, applicationID)
		{
			this.EndOfCampaignMessage	= new Dictionary<LanguageCode, List<ModuleComponent>>();
		}
		#endregion

		#region Static Fields
		public	new static readonly string	DefaultName				= "[Inbound Module]";

		public	new static readonly string	ModuleType				= "inboundModule";
		#endregion

		#region Properties
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		//!!!PENDING: Get children from this
		public	Dictionary<LanguageCode, List<ModuleComponent>>				EndOfCampaignMessage	{ get; set; }

		[JsonIgnore]
		public	override string												Type					{ get { return ModuleType; } }

		[JsonIgnore]
		public override	Dictionary<LanguageCode, List<ModuleComponent>>		AllComponents
		{
			get
			{
				Dictionary<LanguageCode, List<ModuleComponent>>	dict	= base.AllComponents;

				foreach(LanguageCode language in this.EndOfCampaignMessage.Keys)
				{
					if(!dict.ContainsKey(language))
						dict.Add(language, new List<ModuleComponent>());
					dict[language].AddRange(this.EndOfCampaignMessage[language]);
				}
				return dict;
			}
		}
		#endregion

		#region Methods
		public	override void Mark(FlowApplication application)
		{
			base.Mark(application);

			foreach(List<ModuleComponent> lmc in this.EndOfCampaignMessage.Values)
			{
				foreach(ModuleComponent component in lmc)
				{
					component.Mark(application);
				}
			}
		}

		public override void RemoveLanguage(string language)
		{
			base.RemoveLanguage(language);

			this.EndOfCampaignMessage.Remove(language);
		}
		#endregion

		#region IEquatable
		public bool Equals(InboundModule other)
		{
			return other != null && base.Equals(other) &&
				(this.EndOfCampaignMessage	== null ? other.EndOfCampaignMessage	== null :this.EndOfCampaignMessage.Equal(other.EndOfCampaignMessage)	);
		}
		#endregion
	}
}
