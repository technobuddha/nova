using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Newtonsoft.Json;
using LanguageCode = System.String;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	[EntitySourceMaker(typeof(OutboundModuleEntitySourceMaker))]
	[JsonObject(MemberSerialization.OptIn)]

	public class OutboundModule : VoiceModule
	{
		#region Constructors
		public OutboundModule()
			: this(DefaultName, null)
		{
		}
		public OutboundModule(int? moduleId = null)
			:this(DefaultName, moduleId)
		{
		}

		public OutboundModule(int? moduleId, int? applicationID)
			:this(DefaultName, moduleId, applicationID)
		{
		}

		public OutboundModule(string moduleName, int? moduleId, int? applicationID = null)
			:base(moduleName, moduleId, applicationID)
		{
			this.AnsweringMachine = new Dictionary<LanguageCode, List<ModuleComponent>>();
		}
		#endregion

		#region Static Fields
		public	new static readonly string							DefaultName			= "[Outbound Module]";

		public	new static readonly string							ModuleType			= "outboundModule";
		#endregion

		#region Properties
		//!!!PENDING: Get children from this
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public			Dictionary<LanguageCode, List<ModuleComponent>>		AnsweringMachine	{ get; set; }

		[JsonIgnore]
		public override string												Type				{ get { return ModuleType; } }

		[JsonIgnore]
		public override	Dictionary<LanguageCode, List<ModuleComponent>>		AllComponents
		{
			get
			{
				Dictionary<LanguageCode, List<ModuleComponent>>	dict	= base.AllComponents;
				foreach(LanguageCode language in this.AnsweringMachine.Keys)
				{
					if(!dict.ContainsKey(language))
						dict.Add(language, new List<ModuleComponent>());
					dict[language].AddRange(this.AnsweringMachine[language]);
				}
				return dict;
			}
		}
		#endregion

		#region Methods
		public	override void Mark(FlowApplication application)
		{
			base.Mark(application);

			foreach(List<ModuleComponent> lmc in this.AnsweringMachine.Values)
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

			this.AnsweringMachine.Remove(language);
		}
		#endregion

		#region IEquatable
		public bool Equals(OutboundModule other)
		{
			return other != null && base.Equals(other) &&
				(this.AnsweringMachine	== null ? other.AnsweringMachine	== null :this.AnsweringMachine.Equal(other.AnsweringMachine));
		}
		#endregion
	}
}
