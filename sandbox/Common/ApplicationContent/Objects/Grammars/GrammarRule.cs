using Newtonsoft.Json;
using System.Collections.Generic;
using System.Text.RegularExpressions;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Grammars
{
	[JsonObject(MemberSerialization.OptIn)]
	public class GrammarRule
	{
		#region Constructors
		public							GrammarRule(string name, string language, string label, List<string> semantics, string regex)
		{
			this.Name					= name;
			this.Language				= language;
			this.Label					= string.IsNullOrWhiteSpace(label) ? null : label;
			this.Semantics				= semantics;
			this.Regex					= string.IsNullOrWhiteSpace(regex) ? null : new Regex(regex, RegexOptions.IgnoreCase);
		}
		#endregion Constructors

		#region Properties
		[JsonProperty]
		public			string			Name						{ get; private set; }

		[JsonProperty]
		public			string			Language					{ get; private set; }

		[JsonProperty]
		public			string			Label						{ get; private set; }

		[JsonProperty]
		public			List<string>	Semantics					{ get; private set; }

		[JsonProperty]
		public			Regex			Regex						{ get; private set; }
		#endregion Properties

		#region Methods
		public			bool			Match(string language, string label, List<string> semantics, string text)
		{
			if(this.Language.ToUpper() != language.ToUpper())
				return false;

			if(this.Label != null && this.Label.ToUpper() != label.ToUpper())
				return false;

			if(this.Semantics != null)
			{
				List<string>	words	= new List<string>(this.Semantics);
				if(!semantics.EqualsList(this.Semantics))
					return false;
			}

			if(this.Regex != null && !this.Regex.IsMatch(text))
				return false;

			return true;
		}
		#endregion Methods
	}
}
