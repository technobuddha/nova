using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.AudioPrompts
{
	[JsonObject(MemberSerialization.OptIn)]
	public class AudioDuplicateCheck
	{
		[JsonProperty]
		public	string			ID					{ get; set; }

		[JsonProperty]
		public	string			Filename			{ get; set; }

		[JsonProperty]
		public	string			PromptText			{ get; set; }

		[JsonProperty]
		public	string			VoiceTalent			{ get; set; }

		[JsonProperty]
		public	string			Tags				{ get; set; }
	}
}
