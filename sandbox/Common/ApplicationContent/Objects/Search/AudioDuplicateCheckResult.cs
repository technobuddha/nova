using System.Collections.Generic;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Search
{
	[JsonObject(MemberSerialization.OptIn)]
	public class AudioDuplicateCheckResult
	{
		public	AudioDuplicateCheckResult(string filename)
		{
			this.Filename			= filename;
			this.LocalDuplicates	= new List<string>();
			this.CloudDuplicate		= null;
		}

		[JsonProperty]
		public	string			Filename			{ get; set; }

		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	List<string>	LocalDuplicates		{ get; set; }

		[JsonProperty]
		public	string			CloudDuplicate		{ get; set; }
	}
}
