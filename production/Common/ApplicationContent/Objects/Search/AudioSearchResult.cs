using System.Collections.Generic;
using Eliza.Nova.Common.ApplicationContent.Objects.AudioPrompts;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Search
{
	[JsonObject(MemberSerialization.OptIn)]
	public class AudioSearchResult: SearchResult
	{
		public AudioSearchResult()
			:base()
		{
			this.AudioPrompts	= new Dictionary<double, AudioPrompt>();
		}

		[JsonProperty(TypeNameHandling=TypeNameHandling.None, ItemTypeNameHandling=TypeNameHandling.None)]
		public Dictionary<double, AudioPrompt>	AudioPrompts		{ get; set; }

		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	AudioPrompt						BoundAudioPrompt	{ get; set; }
	}
}
