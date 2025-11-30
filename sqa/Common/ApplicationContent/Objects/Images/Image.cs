using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Images
{
	[JsonObject(MemberSerialization.OptIn)]
	public class Image
	{
		#region Constructor
		public Image()
		{
		}
		#endregion

		#region Properties
		[JsonProperty]
		public	string				ID						{ get; set; }

		[JsonProperty]
		public	int					CustomerID				{ get; set; }

		[JsonProperty]
		public	string				Extension				{ get; set; }

		[JsonProperty]
		public	string				Filename				{ get; set; }

		[JsonProperty]
		public	int					Color					{ get; set; }

		[JsonProperty]
		public	string				Description				{ get; set; }

		[JsonProperty]
		public	string[]			Tags					{ get; set; }

		[JsonProperty]
		public	int					Width					{ get; set; }

		[JsonProperty]
		public	int					Height					{ get; set; }

		[JsonProperty]
		public	bool				Deprecated				{ get; set; }
		#endregion
	}
}
