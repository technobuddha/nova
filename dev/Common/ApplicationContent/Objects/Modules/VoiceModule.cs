using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors.Value;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors.Value;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	[JsonObject(MemberSerialization.OptIn)]
	public abstract class VoiceModule : ComponentModule
	{
		#region Constructors
		public VoiceModule()
			: this(DefaultName, null)
		{
		}
		public VoiceModule(int? moduleId = null)
			:this(DefaultName, moduleId)
		{
		}

		public VoiceModule(int? moduleId, int? applicationID)
			:this(DefaultName, moduleId, applicationID)
		{
		}

		public VoiceModule(string moduleName, int? moduleId, int? applicationID = null)
			:base(moduleName, moduleId, applicationID)
		{
			this.VoiceTalents	= new Dictionary<string, string>();
		}
		#endregion

		#region Properties
		[DifferenceDetector(typeof(VoiceTalentsDifferenceDetector))]
		[SimilarityDetector(typeof(VoiceTalentsSimilarityDetector))]
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	Dictionary<string, string>	VoiceTalents			{ get; set; }
		#endregion

		#region Methods
		public virtual void Mark(FlowApplication application)
		{
			foreach(List<ModuleComponent> lmc in this.Components.Values)
			{
				foreach(ModuleComponent component in lmc)
				{
					component.Mark(application);
				}
			}
		}

		public virtual void Unmark(Application application)
		{
			foreach(List<ModuleComponent> lmc in this.Components.Values)
			{
				foreach(ModuleComponent component in lmc)
				{
					component.Unmark(application);
				}
			}
		}

		public virtual void Unbind(Application application)
		{
			foreach(KeyValuePair<string, List<ModuleComponent>> kvp in this.Components)
			{
				foreach(ModuleComponent component in kvp.Value)
				{
					component.Unbind(application);
				}
			}
		}
	   
		#endregion

		#region IEquatable
		public bool Equals(VoiceModule other)
		{
			return	other != null && base.Equals(other) &&
					(this.VoiceTalents		== null ? other.VoiceTalents	== null : this.VoiceTalents.EqualsDictionary(other.VoiceTalents));
		}
		#endregion
	}
}
