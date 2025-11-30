using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Images
{
	[JsonObject(MemberSerialization.OptIn)]
	public class ImageDuplicateCheck
	{
		[JsonProperty]
		public	string			Filename			{ get; set; }

		[JsonProperty]
		public	string			ID					{ get; set; }

		[JsonProperty]
		public	string			Sha1				{ get; set; }

		[JsonProperty]
		public	int				CustomerID			{ get; set; }
	}
}
