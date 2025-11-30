using System.ComponentModel;

namespace Eliza.Nova.Common.ApplicationContent.Objects.AudioPrompts
{
	/// <summary>
	/// Enum SearchType
	/// </summary>
	public enum SearchType
	{
		/// <summary>
		/// Search for containing
		/// </summary>
		[Description("Contains")]		Contains,
		/// <summary>
		/// Search full text
		/// </summary>
		[Description("Full Text")]		FullText,
		/// <summary>
		/// Search for begins with string
		/// </summary>
		[Description("Begins With")]	BeginsWith,
		/// <summary>
		/// Search for ends with string
		/// </summary>
		[Description("Ends With")]		EndsWith
	}
}