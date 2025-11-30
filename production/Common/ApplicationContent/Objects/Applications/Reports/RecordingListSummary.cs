using System.Collections.Generic;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Applications.Reports
{
	[JsonObject(MemberSerialization.OptIn)]
	public class RecordingListSummary
	{
		#region Constructors
		public	RecordingListSummary(string name)
		{
			this.Name		= name;
			this.Errors		= new List<string>();
		}
		#endregion

		#region Properties
		[JsonProperty]
		public	string					Name							{ get; set; }

		[JsonProperty]
		public  int						Marked							{ get; set; }

		[JsonProperty]
		public	int						Unmarked						{ get; set; }

		[JsonProperty]
		public	int						Bound							{ get; set; }

		[JsonProperty]
		public	int						Unbound							{ get; set; }

		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	List<string>			Errors							{ get; set; }

		[JsonProperty]
		public	bool					HasErrors						{ get { return Unmarked > 0; } }
		#endregion
	}
}
