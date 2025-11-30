using Eliza.Nova.Common.EntityVersionComparison;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparisonTests;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.SimilarityDetectors.Value;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Prompts;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContentTests.Differencing.Objects.ModuleComponents
{
	[TestClass]
	public class QuestionTests
	{

//--- support functions --------------------------------------

		public QuestionTests()
		{
			_defaultQuestionPrompt = new PromptList();
			_defaultQuestionPrompt.Add(new StaticPrompt() { Text = _expectedDefaultQuestionPrompt });
			_defaultQuestionTags = new Dictionary<string, string>()
				{ { "abc", "def" }, {  "abc1", "def1" }  };
			_defaultSemantics = new List<string>() { "semantics" };
			_defaultPardonMe = new List<PromptList> {  new PromptList() };
			_defaultPardonMe[0].Add(new StaticPrompt() { Text = _expectedDefaultPardonMe });
			_defaultHoldPrompt = new PromptList();
			_defaultHoldPrompt.Add(new StaticPrompt() { Text = _expectedDefaultHoldPrompt });
			_defaultReadyPrompt = new PromptList();
			_defaultReadyPrompt.Add(new StaticPrompt() { Text = _expectedDefaultReadyPrompt });

			TagsDifferenceDetector tdd = new TagsDifferenceDetector();
			_expectedDefaultTags = (string)tdd.PrepareValue(_defaultQuestionTags);
		}

		public Question CreateDefaultQuestion(QuestionType questionType)
		{
			Guid id = Guid.NewGuid();
			Question question = new Question() { ID = id };
			question.QuestionType = questionType;
			question.QuestionLabel = _defaultQuestionLabel;
			question.QuestionTags = _defaultQuestionTags;
			question.DisplayText = _defaultDisplayText;
			question.QuestionPrompt = _defaultQuestionPrompt;
			question.Semantics = _defaultSemantics;
			question.PardonMes = _defaultPardonMe;
			question.HoldPrompt = _defaultHoldPrompt;
			question.ReadyPrompt = _defaultReadyPrompt;
			question.LoopTimeout = _defaultLoopTimeout;
			question.MaxTimeout = _defaultMaxTimeout;
			question.EnableAMD = _defaultEnableAMD;
			question.EnableDTMF = _defaultEnableDTMF;
			question.VerificationType = _defaultVerificationType;
			question.Verification = _defaultVerification;
			return question;
		}

		string _defaultQuestionLabel = "QuestionLabel";
		Dictionary<string, string> _defaultQuestionTags;
		string _defaultDisplayText = "DisplayText";
		string _expectedDefaultQuestionPrompt = "QuestionPrompt";
		PromptList _defaultQuestionPrompt;
		List<string> _defaultSemantics;
		const string _expectedDefaultPardonMe = "PardonMePrompt";
		List<PromptList> _defaultPardonMe = new List<PromptList> { new PromptList { new StaticPrompt(_expectedDefaultPardonMe) } };
		string _expectedDefaultHoldPrompt = "HoldPrompt";
		PromptList _defaultHoldPrompt;
		string _expectedDefaultReadyPrompt = "ReadyPrompt";
		PromptList _defaultReadyPrompt;
		int _defaultLoopTimeout = 1;
		int _defaultMaxTimeout = 60;
		bool _defaultEnableAMD = true;
		bool _defaultEnableDTMF = false;
		string _expectedDefaultTags;
		VerificationType _defaultVerificationType = VerificationType.UNKNOWN;
		string _defaultVerification = "Verification";

		string _textualDifference = "DIFFERENT";

//--- test cases ---------------------------------------------

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_ConfirmPropertySources()
		{
			Question question = CreateDefaultQuestion(QuestionType.Normal);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource questionEntitySource = runner.CreateEntitySource(question, question.ID.ToString());
			runner.TestEntityDifferenceDetector(questionEntitySource,
				typeof(QuestionEntityDifferenceDetector), 15);
			runner.TestPropertyDifferenceSource(questionEntitySource,
				nameof(Question.QuestionType), QuestionType.Normal,
				typeof(EnumeratedTypeDifferenceDetector));
			runner.TestPropertyDifferenceSource(questionEntitySource,
				nameof(Question.QuestionLabel), _defaultQuestionLabel,
				typeof(EnumeratedStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(questionEntitySource,
				nameof(Question.QuestionTags), _defaultQuestionTags,
				typeof(TagsDifferenceDetector));
			runner.TestPropertyDifferenceSource(questionEntitySource,
				nameof(Question.DisplayText), _defaultDisplayText,
				typeof(FreeFormStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(questionEntitySource,
				nameof(Question.QuestionPrompt), _expectedDefaultQuestionPrompt,
				typeof(FreeFormStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(questionEntitySource,
				nameof(Question.Semantics), _defaultSemantics,
				typeof(EnumerableOfTDifferenceDetector<string>));
			runner.TestPropertyDifferenceSource(questionEntitySource,
				nameof(Question.PardonMes), _expectedDefaultPardonMe,
				typeof(FreeFormStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(questionEntitySource,
				nameof(Question.HoldPrompt), _expectedDefaultHoldPrompt,
				typeof(FreeFormStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(questionEntitySource,
				nameof(Question.ReadyPrompt), _expectedDefaultReadyPrompt,
				typeof(FreeFormStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(questionEntitySource,
				nameof(Question.LoopTimeout), _defaultLoopTimeout,
				typeof(IntegerDifferenceDetector));
			runner.TestPropertyDifferenceSource(questionEntitySource,
				nameof(Question.MaxTimeout), _defaultMaxTimeout,
				typeof(IntegerDifferenceDetector));
			runner.TestPropertyDifferenceSource(questionEntitySource,
				nameof(Question.EnableAMD), _defaultEnableAMD,
				typeof(BooleanDifferenceDetector));
			runner.TestPropertyDifferenceSource(questionEntitySource,
				nameof(Question.EnableDTMF), _defaultEnableDTMF,
				typeof(BooleanDifferenceDetector));
			runner.TestPropertyDifferenceSource(questionEntitySource,
				nameof(Question.VerificationType), _defaultVerificationType,
				typeof(EnumeratedTypeDifferenceDetector));
			runner.TestPropertyDifferenceSource(questionEntitySource,
				nameof(Question.Verification), _defaultVerification,
				typeof(DefinitionNameDifferenceDetector));

		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_QuestionTypeNormal()
		{

			Question original = CreateDefaultQuestion(QuestionType.Normal);
			Question revision = CreateDefaultQuestion(QuestionType.Normal);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_QuestionTypeNormal_HoldPromptDifferencesAreIgnored()
		{
			Question original = CreateDefaultQuestion(QuestionType.Normal);
			Question revision = CreateDefaultQuestion(QuestionType.Normal);
			original.HoldPrompt = new PromptList();
			original.HoldPrompt.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_QuestionTypeNormal_ReadyPromptDifferencesAreIgnored()
		{
			Question original = CreateDefaultQuestion(QuestionType.Normal);
			Question revision = CreateDefaultQuestion(QuestionType.Normal);
			original.ReadyPrompt = new PromptList();
			original.ReadyPrompt.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_QuestionTypeOpenEnded_SemanticDifferencesAreIgnored()
		{
			Question original = CreateDefaultQuestion(QuestionType.OpenEnded);
			Question revision = CreateDefaultQuestion(QuestionType.OpenEnded);
			original.Semantics = new List<string> { _textualDifference };

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_QuestionTypeOpenEnded_PardonMeDifferencesAreIgnored()
		{
			Question original = CreateDefaultQuestion(QuestionType.OpenEnded);
			Question revision = CreateDefaultQuestion(QuestionType.OpenEnded);
			original.PardonMes = new List<PromptList> { new PromptList() };
			original.PardonMes[0].Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_QuestionTypeOpenEnded_HoldPromptDifferencesAreIgnored()
		{
			Question original = CreateDefaultQuestion(QuestionType.OpenEnded);
			Question revision = CreateDefaultQuestion(QuestionType.OpenEnded);
			original.HoldPrompt = new PromptList();
			original.HoldPrompt.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_QuestionTypeOpenEnded_ReadyPromptDifferencesAreIgnored()
		{
			Question original = CreateDefaultQuestion(QuestionType.OpenEnded);
			Question revision = CreateDefaultQuestion(QuestionType.OpenEnded);
			original.ReadyPrompt = new PromptList();
			original.ReadyPrompt.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_QuestionTypeHold_QuestionLabelDifferencesAreIgnored()
		{
			Question original = CreateDefaultQuestion(QuestionType.Hold);
			Question revision = CreateDefaultQuestion(QuestionType.Hold);
			original.QuestionLabel = _textualDifference;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_QuestionTypeHold_SemanticsDifferencesAreIgnored()
		{
			Question original = CreateDefaultQuestion(QuestionType.Hold);
			Question revision = CreateDefaultQuestion(QuestionType.Hold);
			original.Semantics = new List<string>() { _textualDifference };

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_QuestionTypeHold_PardonMeDifferencesAreIgnored()
		{
			Question original = CreateDefaultQuestion(QuestionType.Hold);
			Question revision = CreateDefaultQuestion(QuestionType.Hold);
			original.PardonMes = new List<PromptList> {  new PromptList() };
			original.PardonMes[0].Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}



		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_QuestionTypeNormal_IncludeNoChange()
		{
			Question original = CreateDefaultQuestion(QuestionType.Normal);
			Question revision = CreateDefaultQuestion(QuestionType.Normal);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource,
				true, 13);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.QuestionType), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(EnumeratedTypeDifferenceResult),
				Convert.ToInt32(QuestionType.Normal), Convert.ToInt32(QuestionType.Normal),
				DifferenceType.Unchanged);
			diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.QuestionLabel), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(EnumeratedStringDifferenceResult),
				_defaultQuestionLabel, _defaultQuestionLabel,
				DifferenceType.Unchanged);
			diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.QuestionTags), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult),
				_expectedDefaultTags, _expectedDefaultTags,
				DifferenceType.Unchanged);
			diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.DisplayText), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult),
				_defaultDisplayText, _defaultDisplayText,
				DifferenceType.Unchanged);
			diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.QuestionPrompt), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult),
				_expectedDefaultQuestionPrompt, _expectedDefaultQuestionPrompt,
				DifferenceType.Unchanged);
			diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.Semantics), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(ListOfTDifferenceResult<string>),
				_defaultSemantics, _defaultSemantics,
				DifferenceType.Unchanged);
			diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.PardonMes), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult),
				_expectedDefaultPardonMe, _expectedDefaultPardonMe,
				DifferenceType.Unchanged);
/*
			diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.HoldPrompt), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult),
				_expectedDefaultHoldPrompt, _expectedDefaultHoldPrompt,
				DifferenceType.Unchanged);
			diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.ReadyPrompt), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult),
				_expectedDefaultReadyPrompt, _expectedDefaultReadyPrompt,
				DifferenceType.Unchanged);
*/
			diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.LoopTimeout), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(IntegerDifferenceResult),
				_defaultLoopTimeout, _defaultLoopTimeout,
				DifferenceType.Unchanged);
			diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.MaxTimeout), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(IntegerDifferenceResult),
				_defaultMaxTimeout, _defaultMaxTimeout,
				DifferenceType.Unchanged);
			diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.EnableAMD), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(BooleanDifferenceResult),
				_defaultEnableAMD, _defaultEnableAMD,
				DifferenceType.Unchanged);
			diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.EnableDTMF), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(BooleanDifferenceResult),
				_defaultEnableDTMF, _defaultEnableDTMF,
				DifferenceType.Unchanged);

			diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.VerificationType), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(EnumeratedTypeDifferenceResult),
				Convert.ToInt32(_defaultVerificationType),
				Convert.ToInt32(_defaultVerificationType),
				DifferenceType.Unchanged);

			diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.Verification), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(TypeCustomizableDifferenceResult<string>),
				_defaultVerification, _defaultVerification,
				DifferenceType.Unchanged);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_QuestionLabel()
		{
			Question original = CreateDefaultQuestion(QuestionType.Normal);
			Question revision = CreateDefaultQuestion(QuestionType.Normal);
			revision.QuestionLabel = _textualDifference;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource,
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.QuestionLabel), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(EnumeratedStringDifferenceResult),
				_defaultQuestionLabel, _textualDifference,
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_QuestionTags()
		{
			Question original = CreateDefaultQuestion(QuestionType.Normal);
			Question revision = CreateDefaultQuestion(QuestionType.Normal);
			revision.QuestionTags = new Dictionary<string, string>() { { _textualDifference, "" } };
			TagsDifferenceDetector tdd = new TagsDifferenceDetector();
			var expectedRevTags = tdd.PrepareValue(revision.QuestionTags);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource,
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.QuestionTags), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult),
				_expectedDefaultTags, expectedRevTags,
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_DisplayText()
		{
			Question original = CreateDefaultQuestion(QuestionType.Normal);
			Question revision = CreateDefaultQuestion(QuestionType.Normal);
			revision.DisplayText = _textualDifference;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource,
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.DisplayText), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult),
				_defaultDisplayText, _textualDifference,
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_QuestionPrompt()
		{
			Question original = CreateDefaultQuestion(QuestionType.Normal);
			Question revision = CreateDefaultQuestion(QuestionType.Normal);
			revision.QuestionPrompt = new PromptList();
			revision.QuestionPrompt.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource,
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.QuestionPrompt), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult),
				_expectedDefaultQuestionPrompt, _textualDifference,
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_Semantics()
		{
			Question original = CreateDefaultQuestion(QuestionType.Normal);
			Question revision = CreateDefaultQuestion(QuestionType.Normal);
			revision.Semantics = new List<string>() { _textualDifference };

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource,
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.Semantics), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(ListOfTDifferenceResult<string>),
				_defaultSemantics, revision.Semantics,
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_PardonMe()
		{
			Question original = CreateDefaultQuestion(QuestionType.Normal);
			Question revision = CreateDefaultQuestion(QuestionType.Normal);
			revision.PardonMes = new List<PromptList> {  new PromptList() };
			revision.PardonMes[0].Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource,
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.PardonMes), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult),
				_expectedDefaultPardonMe, _textualDifference,
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_HoldPrompt()
		{
			Question original = CreateDefaultQuestion(QuestionType.Hold);
			Question revision = CreateDefaultQuestion(QuestionType.Hold);
			revision.HoldPrompt = new PromptList();
			revision.HoldPrompt.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource,
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.HoldPrompt), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult),
				_expectedDefaultHoldPrompt, _textualDifference,
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_ReadyPrompt()
		{
			Question original = CreateDefaultQuestion(QuestionType.Hold);
			Question revision = CreateDefaultQuestion(QuestionType.Hold);
			revision.ReadyPrompt = new PromptList();
			revision.ReadyPrompt.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource,
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.ReadyPrompt), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult),
				_expectedDefaultReadyPrompt, _textualDifference,
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_LoopTimeout()
		{
			Question original = CreateDefaultQuestion(QuestionType.Hold);
			Question revision = CreateDefaultQuestion(QuestionType.Hold);
			revision.LoopTimeout = revision.LoopTimeout + 100;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource,
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.LoopTimeout), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(IntegerDifferenceResult),
				_defaultLoopTimeout, revision.LoopTimeout,
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_MaxTimeout()
		{
			Question original = CreateDefaultQuestion(QuestionType.Hold);
			Question revision = CreateDefaultQuestion(QuestionType.Hold);
			revision.MaxTimeout = revision.MaxTimeout + 100;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource,
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.MaxTimeout), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(IntegerDifferenceResult),
				_defaultMaxTimeout, revision.MaxTimeout,
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_EnableAMD()
		{
			Question original = CreateDefaultQuestion(QuestionType.Hold);
			Question revision = CreateDefaultQuestion(QuestionType.Hold);
			revision.EnableAMD = !original.EnableAMD;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource,
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.EnableAMD), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(BooleanDifferenceResult),
				_defaultEnableAMD, revision.EnableAMD,
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_EnableDTMF()
		{
			Question original = CreateDefaultQuestion(QuestionType.Hold);
			Question revision = CreateDefaultQuestion(QuestionType.Hold);
			revision.EnableDTMF = !original.EnableDTMF;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource,
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Question.EnableDTMF), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(BooleanDifferenceResult),
				_defaultEnableDTMF, revision.EnableDTMF,
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ConfirmPropertySources()
		{
			Question original = CreateDefaultQuestion(QuestionType.Normal);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource questionEntitySource = runner.CreateEntitySource(original, original.ID.ToString());

			runner.TestEntitySimilarityDetector(questionEntitySource,
				typeof(QuestionEntitySimilarityDetector), 15);
			runner.TestPropertySimilaritySource(questionEntitySource,
				nameof(Question.QuestionType), QuestionType.Normal,
				typeof(EnumeratedTypeSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource,
				nameof(Question.QuestionLabel), _defaultQuestionLabel,
				typeof(EnumeratedStringSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource,
				nameof(Question.QuestionTags), _defaultQuestionTags,
				typeof(TagsSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource,
				nameof(Question.DisplayText), _defaultDisplayText,
				typeof(FreeFormStringSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource,
				nameof(Question.QuestionPrompt), _expectedDefaultQuestionPrompt,
				typeof(FreeFormStringSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource,
				nameof(Question.Semantics), _defaultSemantics,
				typeof(EnumerableOfTSimilarityDetector<string>));
			runner.TestPropertySimilaritySource(questionEntitySource,
				nameof(Question.PardonMes), _expectedDefaultPardonMe,
				typeof(FreeFormStringSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource,
				nameof(Question.HoldPrompt), _expectedDefaultHoldPrompt,
				typeof(FreeFormStringSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource,
				nameof(Question.ReadyPrompt), _expectedDefaultReadyPrompt,
				typeof(FreeFormStringSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource,
				nameof(Question.LoopTimeout), _defaultLoopTimeout,
				typeof(IntegerSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource,
				nameof(Question.MaxTimeout), _defaultMaxTimeout,
				typeof(IntegerSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource,
				nameof(Question.EnableAMD), _defaultEnableAMD,
				typeof(BooleanSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource,
				nameof(Question.EnableDTMF), _defaultEnableDTMF,
				typeof(BooleanSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource,
				nameof(Question.VerificationType), _defaultVerificationType,
				typeof(EnumeratedTypeSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource,
				nameof(Question.Verification), _defaultVerification,
				typeof(DefinitionNameSimilarityDetector));
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch_QuestionTypeNormal()
		{
			Question original = CreateDefaultQuestion(QuestionType.Normal);
			Question revision = CreateDefaultQuestion(QuestionType.Normal);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch_QuestionTypeNormal_HoldPromptDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.Normal);
			Question revision = CreateDefaultQuestion(QuestionType.Normal);
			revision.HoldPrompt = new PromptList();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}
		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch_QuestionTypeNormal_ReadyPromptDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.Normal);
			Question revision = CreateDefaultQuestion(QuestionType.Normal);
			revision.ReadyPrompt = new PromptList();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch_QuestionTypeOpenEnded_SemanticsDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.OpenEnded);
			Question revision = CreateDefaultQuestion(QuestionType.OpenEnded);
			revision.Semantics = new List<string>() { _textualDifference };

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}
		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch_QuestionTypeOpenEnded_PardonMeDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.OpenEnded);
			Question revision = CreateDefaultQuestion(QuestionType.OpenEnded);
			revision.PardonMes = new List<PromptList> { new PromptList() };

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}
		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch_QuestionTypeOpenEnded_HoldPromptDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.OpenEnded);
			Question revision = CreateDefaultQuestion(QuestionType.OpenEnded);
			revision.HoldPrompt = new PromptList();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch_QuestionTypeOpenEnded_ReadyPromptDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.OpenEnded);
			Question revision = CreateDefaultQuestion(QuestionType.OpenEnded);
			revision.ReadyPrompt = new PromptList();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch_QuestionTypeHold_QuestionLabelDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.Hold);
			Question revision = CreateDefaultQuestion(QuestionType.Hold);
			revision.QuestionLabel = "";

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch_QuestionTypeHold_SemanticsDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.Hold);
			Question revision = CreateDefaultQuestion(QuestionType.Hold);
			revision.Semantics = new List<string>() { _textualDifference };

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch_QuestionTypeHold_PardonMeDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.Hold);
			Question revision = CreateDefaultQuestion(QuestionType.Hold);
			revision.PardonMes = new List<PromptList> {  new PromptList() };

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_QuestionTypeDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.Normal);
			Question revision = CreateDefaultQuestion(QuestionType.Hold);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_QuestionLabelDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.Normal);
			Question revision = CreateDefaultQuestion(QuestionType.Normal);
			revision.QuestionLabel = "";

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_QuestionTagsDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.Normal);
			Question revision = CreateDefaultQuestion(QuestionType.Normal);
			revision.QuestionTags = new Dictionary<string, string>();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_DisplayTextDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.Normal);
			Question revision = CreateDefaultQuestion(QuestionType.Normal);
			revision.DisplayText = "";

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_QuestionPromptDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.Normal);
			Question revision = CreateDefaultQuestion(QuestionType.Normal);
			revision.QuestionPrompt = new PromptList();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_SemanticsDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.Normal);
			Question revision = CreateDefaultQuestion(QuestionType.Normal);
			revision.Semantics = new List<string>() { _textualDifference };

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_PardonMeDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.Normal);
			Question revision = CreateDefaultQuestion(QuestionType.Normal);
			revision.PardonMes = new List<PromptList> {  new PromptList() };

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_HoldPromptDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.Hold);
			Question revision = CreateDefaultQuestion(QuestionType.Hold);
			revision.HoldPrompt = new PromptList();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_ReadyPromptDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.Hold);
			Question revision = CreateDefaultQuestion(QuestionType.Hold);
			revision.ReadyPrompt = new PromptList();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_LoopTimeoutDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.Hold);
			Question revision = CreateDefaultQuestion(QuestionType.Hold);
			revision.LoopTimeout = revision.LoopTimeout + 100;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_MaxTimeoutDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.Hold);
			Question revision = CreateDefaultQuestion(QuestionType.Hold);
			revision.MaxTimeout = revision.MaxTimeout + 100;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_EnableAMDDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.Hold);
			Question revision = CreateDefaultQuestion(QuestionType.Hold);
			revision.EnableAMD = !original.EnableAMD;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_EnableDTMFDifferent()
		{
			Question original = CreateDefaultQuestion(QuestionType.Hold);
			Question revision = CreateDefaultQuestion(QuestionType.Hold);
			revision.EnableDTMF = !original.EnableDTMF;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionTags), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.DisplayText), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.QuestionPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.Semantics), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.PardonMes), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.HoldPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.ReadyPrompt), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.LoopTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.MaxTimeout), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableAMD), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Question.EnableDTMF), EntitySimilarityAlgorithm.NoMatch);
		}

	}
}
