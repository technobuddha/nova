using System.Runtime.Serialization;

namespace Eliza.Nova.Common.NovaContentTransformationsLib.CodeGenerators
{
	/// <summary>
	/// Data contract for reportable questions
	/// </summary>
	[DataContract]
	public class ReportableQuestion
	{
		/// <summary>
		/// Constructor
		/// </summary>
		/// <param name="questionLabel">question Label</param>
		/// <param name="questionText">question Text</param>
		/// <param name="displayText">display Text</param>
		/// <param name="questionSequence">question Sequence</param>
		/// <param name="answerType">answer Type</param>
		/// <param name="semanticResponses">semantic Responses</param>
		public ReportableQuestion(string questionLabel, string questionText, string displayText, int questionSequence, bool openEnded, string semanticResponses)
		{
			QuestionLabel = questionLabel;
			QuestionText = questionText;
			DisplayText = displayText;
			QuestionSequence = questionSequence;
			OpenEnded = openEnded;
			SemanticResponses = semanticResponses;
		}

		/// <summary>
		/// Question Label
		/// </summary>
		[DataMember]
		public string QuestionLabel { get; set; }

		/// <summary>
		/// Question Text
		/// </summary>
		[DataMember]
		public string QuestionText { get; set; }

		/// <summary>
		/// Display text
		/// </summary>
		[DataMember]
		public string DisplayText { get; set; }

		/// <summary>
		/// Question Sequence
		/// </summary>
		[DataMember]
		public int QuestionSequence { get; set; }

		/// <summary>
		/// OpenEnded question
		/// </summary>
		[DataMember]
		public bool OpenEnded { get; set; }

		/// <summary>
		/// Semantic responses
		/// </summary>
		[DataMember]
		public string SemanticResponses { get; set; }
	}
}
