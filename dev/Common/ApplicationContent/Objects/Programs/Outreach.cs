using Newtonsoft.Json;
using System;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Programs
{
	[JsonObject(MemberSerialization.OptIn)]
	public class Outreach
	{
		public Outreach()
		{
			Name = "New OutReach";
			Id = String.Empty;
			Targeting = new Dictionary<string, string>();
		}

		[JsonProperty]
		public string Id { get; set; }

		[JsonProperty]
		public List<Modality> Modalities { get; set; }

		[JsonProperty]
		public string Name { get; set; }

		[JsonProperty]
		public int OrderNumber { get; set; }

		[JsonProperty]
		public Dictionary<string, string> Targeting { get; set; }

		[JsonProperty]
		public string Timing { get; set; }
	}
}
