using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Programs
{
	/// <summary>
	/// Program data
	/// </summary>
	public class Program
	{
		/// <summary>
		/// Outreaches contained in this program
		/// </summary>
		public List<MemberPathway> MemberPathways { get; set; }

		/// <summary>
		/// Program Id
		/// </summary>
		public string Id { get; set; }
	}
}
