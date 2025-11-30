using Eliza.Nova.Common.EntityVersionComparison.EntityStateIncludesProperty;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.IncludeProperties
{
	public class QuestionIncludesProperty : 
		BaseEntityStateIncludesProperty<Question, QuestionType>
	{
		protected override string GetPropertyNameWithValue()
		{
			return nameof(Question.QuestionType);
		}

		protected override void Prepare()
		{
			Register(QuestionType.Normal, // omits: HoldPrompt, ReadyPrompt
					nameof(Question.QuestionLabel),
					nameof(Question.QuestionTags),
					nameof(Question.DisplayText),
					nameof(Question.QuestionPrompt),
					nameof(Question.Semantics),
					nameof(Question.PardonMes),
					nameof(Question.LoopTimeout),
					nameof(Question.MaxTimeout),
					nameof(Question.EnableAMD),
					nameof(Question.EnableDTMF),
					nameof(Question.VerificationType),
					nameof(Question.Verification)
				);

			Register(QuestionType.OpenEnded, // omits: Semantics, PardonMe, HoldPrompt, ReadyPrompt, VerificationType, Verification
					nameof(Question.QuestionLabel),
					nameof(Question.QuestionTags),
					nameof(Question.DisplayText),
					nameof(Question.QuestionPrompt),
					nameof(Question.LoopTimeout),
					nameof(Question.MaxTimeout),
					nameof(Question.EnableAMD),
					nameof(Question.EnableDTMF)
				);
			Register(QuestionType.Hold,	// omits: QuestionLabel, Semantics, PardonMe, VerificationType, Verification
					nameof(Question.QuestionTags),
					nameof(Question.DisplayText),
					nameof(Question.QuestionPrompt),
					nameof(Question.HoldPrompt),
					nameof(Question.ReadyPrompt),
					nameof(Question.LoopTimeout),
					nameof(Question.MaxTimeout),
					nameof(Question.EnableAMD),
					nameof(Question.EnableDTMF)
				);
		}
	}
}
