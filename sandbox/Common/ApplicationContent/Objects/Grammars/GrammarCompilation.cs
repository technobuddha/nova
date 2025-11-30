using Newtonsoft.Json;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Grammars
{
	[JsonObject(MemberSerialization.OptIn)]
	public class GrammarCompilation
	{
		#region Constructors
		public		GrammarCompilation(List<string> grammars, Dictionary<OutreachType, Dictionary<string, List<List<string>>>> semantics, Dictionary<OutreachType, List<GrammarRule>> rules)
		{
			this.Grammars		= grammars;
			this.Semantics		= semantics;
			this.Rules			= rules;
		}
		#endregion

		#region Properties
		[JsonProperty]
		public		List<string>										Grammars						{ get; set; }

		[JsonProperty(TypeNameHandling=TypeNameHandling.None, ItemTypeNameHandling=TypeNameHandling.None)]
		public		Dictionary<OutreachType, Dictionary<string, List<List<string>>>>		Semantics						{ get; set; }

		[JsonProperty(ItemTypeNameHandling=TypeNameHandling.None)]
		public		Dictionary<OutreachType, List<GrammarRule>>								Rules							{ get; set; }
		#endregion
	}
}
