using Newtonsoft.Json;
using System;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Languages
{
	[JsonObject(MemberSerialization.OptIn)]
	public class Language: IEquatable<Language>
	{
		#region Constructor
		public Language()
		{
			this.Name			= null;
			this.Code			= null;
			this.Locale			= null;
			this.Translations	= new Dictionary<string, string>();
		}
		#endregion

		#region Properties
		[JsonProperty]
		public	string						Code			{ get; set; }

		[JsonProperty]
		public	string						Name			{ get; set; }

		[JsonProperty]
		public	string						Locale			{ get; set; }

		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public	Dictionary<string, string>	Translations	{ get; private set; }
		#endregion

		#region Methods
		public	string						Translate(string phrase)
		{
			var key	= phrase.ToLower();

			if(this.Translations != null && this.Translations.ContainsKey(key))
				return this.Translations[key].MatchCase(phrase);
			else
				return phrase;
		}
		#endregion

		#region IEquatable
		public bool Equals(Language other)
		{
			return other != null &&
				(this.Code		== null ? other.Code		== null :this.Code.Equals(other.Code))	&&
				(this.Name		== null ? other.Name		== null :this.Name.Equals(other.Name));
		}
		#endregion
	}
}