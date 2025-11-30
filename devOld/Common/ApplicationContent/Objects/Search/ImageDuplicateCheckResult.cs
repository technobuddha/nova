using System.Collections.Generic;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Search
{
	[JsonObject(MemberSerialization.OptIn)]
	public class ImageDuplicateCheckResult
	{
		public	ImageDuplicateCheckResult(string filename)
		{
			this.Filename			= filename;
			this.LocalDuplicates	= new List<string>();
			this.CloudDuplicate		= false;
		}

		[JsonProperty]
		public	string			Filename			{ get; set; }

		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	List<string>	LocalDuplicates		{ get; set; }

		[JsonProperty]
		public	bool			CloudDuplicate		{ get; set; }
	}
}
