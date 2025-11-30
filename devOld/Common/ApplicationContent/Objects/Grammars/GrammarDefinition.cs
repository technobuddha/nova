using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Grammars
{
	[JsonObject(MemberSerialization.OptIn)]
	public class GrammarDefinition
	{
		#region Constructor
		public GrammarDefinition()
			:this(name: null, outreachType: OutreachType.Speech, grammarType: GrammarDefinitionType.Mappings, language: null, text: null)
		{
		}

		public GrammarDefinition(string name, OutreachType outreachType, GrammarDefinitionType grammarType, string language, string text)
		{
			this.Name					= name;
			this.OutreachType			= outreachType;
			this.GrammarDefinitionType	= grammarType;
			this.Language				= language;
			this.Text					= text;
		}
		#endregion

		#region Destructor
		~GrammarDefinition()
		{
		}
		#endregion

		#region Properties
		[JsonProperty]
		public	string						Name						{ get; set; }

		[JsonProperty]
		public	string						Text						{ get; set; }

		[JsonProperty]
		public	GrammarDefinitionType		GrammarDefinitionType		{ get; set; }

		[JsonProperty]
		public	OutreachType				OutreachType				{ get; set; }

		[JsonProperty]
		public	string						Language					{ get; set; }
		#endregion

		#region IEquatable
		public virtual bool Equals(GrammarDefinition other)
		{
			return	(other != null && this.GetType() == other.GetType()																) &&
					(this.Name.Equals(other.Name)																					) &&
					(this.Name			== null ? other.Name			== null :this.Name.Equals(other.Name)						) &&
					(this.Text			== null ? other.Text			== null :this.Text.Equals(other.Text)						) &&
					(this.GrammarDefinitionType.Equals(other.GrammarDefinitionType)													) &&
					(this.Language		== null ? other.Language		== null :this.Language.Equals(other.Language)				);
		}
		#endregion
	}
}
