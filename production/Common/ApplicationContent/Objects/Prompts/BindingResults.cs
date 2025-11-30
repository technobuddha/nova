using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Prompts
{
	[JsonObject(MemberSerialization.OptIn)]
	public class BindingResults
	{
		public	BindingResults(MarkedPrompt marked)
		{
			this.MarkedPrompt	= marked;
			this.Bound			= 0;
			this.NotBound		= 0;
		}

		#region Properties
		[JsonProperty]
		public	MarkedPrompt	MarkedPrompt			{ get; set; }

		[JsonProperty]
		public	int				Bound					{ get; set; }

		[JsonProperty]
		public	int				NotBound				{ get; set; }
		#endregion
	}
}
