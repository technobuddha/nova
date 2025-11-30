using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Search
{
	/// <summary>
	/// Class SearchResult.
	/// </summary>
	[JsonObject(MemberSerialization.OptIn)]
	public class SearchResult
	{
		/// <summary>
		/// Initializes a new instance of the <see cref="SearchResult"/> class.
		/// </summary>
		public SearchResult()
		{
		}

		[JsonProperty]
		public int								Limit				{ get; set; }

		[JsonProperty]
		public int								Skip				{ get; set; }

		[JsonProperty]
		public int								Total				{ get; set; }

	}
}
