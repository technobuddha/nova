using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	[JsonObject(MemberSerialization.OptIn)]
	public class SpeechModule : VoiceModule
	{
		#region Constructors
		public SpeechModule() : this(DefaultName, null)
		{
		}

		public SpeechModule(int? moduleId = null)
			:this(DefaultName, moduleId)
		{
		}

		public SpeechModule(int? moduleId, int? applicationID)
			:this(DefaultName, moduleId, applicationID)
		{
		}

		public SpeechModule(string moduleName, int? moduleId, int? applicationID = null)
			:base(moduleName, moduleId, applicationID)
		{
		}
		#endregion

		#region Static Fields
		public	new static readonly string		DefaultName	= "[Speech Module]";

		public	new static readonly string		ModuleType	= "speechModule";
		#endregion

		#region Properties
		[JsonIgnore]
		public	override string								Type					{ get { return ModuleType; } }
		#endregion

		#region IEquatable
		public bool Equals(SpeechModule other)
		{
			return	other != null && base.Equals(other) &&
					(this.VoiceTalents		== null ? other.VoiceTalents	== null : this.VoiceTalents.EqualsDictionary(other.VoiceTalents));
		}
		#endregion
	}
}
