using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.ApplicationContent.Objects.Images;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Search
{
	[JsonObject(MemberSerialization.OptIn)]
	public class ImageSearchResult: SearchResult
	{
		public ImageSearchResult()
			:base()
		{
			this.Images	= new List<Image>();
		}

		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	List<Image>		Images { get; set; }
	}
}
