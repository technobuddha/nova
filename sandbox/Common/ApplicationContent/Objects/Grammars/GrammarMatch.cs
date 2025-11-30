using System.Text;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Grammars
{
	public class GrammarDefinitionMatch
	{
		public GrammarDefinitionMatch(string type, string questionLabel, string grammarName, string semantics, string text)
		{
			this.Type			= type;
			this.QuestionLabel	= questionLabel;
			this.GrammarName	= grammarName;
			this.Semantics		= semantics;
			this.Text			= text;
		}

		#region Properties
		public		string			Type					{ get; set; }
		public		string			QuestionLabel			{ get; set; }
		public		string			GrammarName				{ get; set; }
		public		string			Semantics				{ get; set; }
		public		string			Text					{ get; set; }

		public		static string	Header					{ get { return @"""LoopType"",""Question Label"",""GrammarDefinition Name"",""Semantics"",""Text"""; } }
		#endregion

		#region Methods
		private		static string	Quote(string text)
		{
			if(text == null)
				return string.Empty;
			else
				return text.Replace("\"", "\"\"");
		}

		public		string			Output()
		{
			StringBuilder	sb	= new StringBuilder();

			sb.Append('"');
			sb.Append(Quote(Type));
			sb.Append("\",\"");
			sb.Append(Quote(QuestionLabel));
			sb.Append("\",\"");
			sb.Append(Quote(GrammarName));
			sb.Append("\",\"");
			sb.Append(Quote(Semantics));
			sb.Append("\",\"");
			sb.Append(Quote(Text));
			sb.Append('"');

			return sb.ToString();
		}
		#endregion
	}
}