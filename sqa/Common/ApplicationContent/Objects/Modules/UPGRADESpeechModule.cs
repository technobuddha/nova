#if UPGRADING
using Eliza.Nova.Common.ApplicationContent.Objects.Languages;
using Eliza.Nova.Common.ApplicationContent.Objects.VoiceTalents;
using Newtonsoft.Json;
using System.Collections.Generic;

using LanguageCode		= System.String;
using VoiceTalentName	= System.String;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Modules
{
	[JsonObject(MemberSerialization.OptIn)]
	public class UPGRADESpeechModule: UPGRADEComponentModule
	{
		public	UPGRADESpeechModule(SpeechModule old)
		:base(old)
		{
			this.VoiceTalents	= old.VoiceTalents;
		}

		#region Properties
		[JsonProperty(TypeNameHandling=TypeNameHandling.None, ItemTypeNameHandling=TypeNameHandling.None)]
		public	Dictionary<LanguageCode, VoiceTalentName>	VoiceTalents			{ get; set; }

		[JsonIgnore]
		public	override string								Type					{ get { return ModuleType; } }
		#endregion
	}
}
#endif
