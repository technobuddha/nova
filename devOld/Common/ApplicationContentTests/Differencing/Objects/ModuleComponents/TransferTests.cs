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
	public class TransferTests
	{

//--- support functions --------------------------------------

		public TransferTests()
		{
			_defaultTransferNumber = new PromptList();
			_defaultTransferNumber.Add(new StaticPrompt() { Text = _expectedDefaultTransferNumber });
			_defaultCallerID = new PromptList();
			_defaultCallerID.Add(new StaticPrompt() { Text = _expectedDefaultCallerID });
			_defaultIntro = new PromptList();
			_defaultIntro.Add(new StaticPrompt() { Text = _expectedDefaultIntro });
			_defaultMusic = new PromptList();
			_defaultMusic.Add(new StaticPrompt() { Text = _expectedDefaultMusic });
			_defaultWhisper = new PromptList();
			_defaultWhisper.Add(new StaticPrompt() { Text = _expectedDefaultWhisper });
			_defaultPresence = new PromptList();
			_defaultPresence.Add(new StaticPrompt() { Text = _expectedDefaultPresence });
			_defaultIvrNavigation = new PromptList();
			_defaultIvrNavigation.Add(new StaticPrompt() { Text = _expectedDefaultIvrNavigation });
			_defaultPostAccept = new PromptList();
			_defaultPostAccept.Add(new StaticPrompt() { Text = _expectedDefaultPostAccept });

		}

		public Transfer CreateDefaultTransfer(TransferType transferType)
		{
			Guid id = Guid.NewGuid();
			Transfer question = new Transfer() { ID = id };
			question.TransferType = transferType;
			question.TransferLabel = _defaultTransferLabel;
			question.Presence = _defaultPresence;
			question.IvrNavigation = _defaultIvrNavigation;
			question.TransferNumber = _defaultTransferNumber;
			question.Whisper = _defaultWhisper;
			question.CallerID = _defaultCallerID;
			question.Intro = _defaultIntro;
			question.Music = _defaultMusic;
			question.WhisperLoopCount = _defaultWhisperLoopCount;
			question.PostAccept = _defaultPostAccept;
			question.LiveAgentApplication = _defaultLiveAgentApplication;
			return question;
		}

		string _defaultTransferLabel = "TransferLabel";
		string _expectedDefaultTransferNumber = "TransferNumber";
		PromptList _defaultWhisper;
		string _expectedDefaultCallerID = "CallerID";
		PromptList _defaultCallerID;
		string _expectedDefaultIntro = "Intro";
		PromptList _defaultIntro;
		string _expectedDefaultMusic = "Music";
		int _defaultWhisperLoopCount = 1;
		PromptList _defaultTransferNumber;
		string _expectedDefaultWhisper = "Whisper";
		PromptList _defaultMusic;
		string _expectedDefaultPresence = "Presence";
		PromptList _defaultPresence;
		string _expectedDefaultIvrNavigation = "IvrNavigation";
		PromptList _defaultIvrNavigation;
		string _expectedDefaultPostAccept = "Post Accept";
		PromptList _defaultPostAccept;
		string _expectedLiveAgentApplication = "LiveAgent";
		string _defaultLiveAgentApplication = "LiveAgent";

		string _textualDifference = "DIFFERENT";

//--- test cases ---------------------------------------------		

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_ConfirmPropertySources()
		{
			Transfer transfer = CreateDefaultTransfer(TransferType.TRANSFER);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(transfer, transfer.ID.ToString());
			runner.TestEntityDifferenceDetector(entitySource, 
				typeof(TransferEntityDifferenceDetector), 12);
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(Transfer.TransferType), TransferType.TRANSFER,
				typeof(EnumeratedTypeDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(Transfer.TransferLabel), _defaultTransferLabel,
				typeof(EnumeratedStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(Transfer.Presence), _expectedDefaultPresence,
				typeof(FreeFormStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(Transfer.IvrNavigation), _expectedDefaultIvrNavigation,
				typeof(FreeFormStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(Transfer.TransferNumber), _expectedDefaultTransferNumber,
				typeof(FreeFormStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(Transfer.Whisper), _expectedDefaultWhisper,
				typeof(FreeFormStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(Transfer.CallerID), _expectedDefaultCallerID,
				typeof(FreeFormStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(Transfer.Intro), _expectedDefaultIntro,
				typeof(FreeFormStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(Transfer.Music), _expectedDefaultMusic,
				typeof(FreeFormStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(Transfer.WhisperLoopCount), _defaultWhisperLoopCount,
				typeof(IntegerDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(Transfer.PostAccept), _expectedDefaultPostAccept,
				typeof(FreeFormStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(Transfer.LiveAgentApplication), _expectedLiveAgentApplication,
				typeof(EnumeratedStringDifferenceDetector));

		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_TransferTypeNormal()
		{

			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_TransferTypeNormal_WhisperDifferencesAreIgnored()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER);
			original.Whisper = new PromptList();
			original.Whisper.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_TransferTypeNormal_PresenceDifferencesAreIgnored()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER);
			original.Presence = new PromptList();
			original.Presence.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_TransferTypeNormal_PostAcceptDifferencesAreIgnored()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER);
			original.PostAccept = new PromptList();
			original.PostAccept.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_TransferTypeNormal_WhisperLoopCountDifferencesAreIgnored()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER);
			original.WhisperLoopCount = original.WhisperLoopCount + 100;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_TransferTypeWhisper_PresenceDifferencesAreIgnored()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER_WHISPER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER_WHISPER);
			original.Presence = new PromptList();
			original.Presence.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_TransferTypeWhisper_PostAcceptDifferencesAreIgnored()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER_WHISPER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER_WHISPER);
			original.PostAccept = new PromptList();
			original.PostAccept.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_TransferTypeNormal_IncludeNoChange()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				true, 7);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Transfer.TransferType), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(EnumeratedTypeDifferenceResult), 
				Convert.ToInt32(TransferType.TRANSFER), Convert.ToInt32(TransferType.TRANSFER), 
				DifferenceType.Unchanged);
			diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Transfer.TransferLabel), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(EnumeratedStringDifferenceResult), 
				_defaultTransferLabel, _defaultTransferLabel, 
				DifferenceType.Unchanged);
			diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Transfer.IvrNavigation), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				_expectedDefaultIvrNavigation, _expectedDefaultIvrNavigation, 
				DifferenceType.Unchanged);
			diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Transfer.TransferNumber), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				_expectedDefaultTransferNumber, _expectedDefaultTransferNumber, 
				DifferenceType.Unchanged);
			diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Transfer.CallerID), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				_expectedDefaultCallerID, _expectedDefaultCallerID, 
				DifferenceType.Unchanged);

			diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Transfer.Intro), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				_expectedDefaultIntro, _expectedDefaultIntro, 
				DifferenceType.Unchanged);
			diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Transfer.Music), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				_expectedDefaultMusic, _expectedDefaultMusic, 
				DifferenceType.Unchanged);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_TransferLabel()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER);
			revision.TransferLabel = _textualDifference;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Transfer.TransferLabel), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(EnumeratedStringDifferenceResult), 
				_defaultTransferLabel, _textualDifference, 
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_Presence()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			revision.Presence = new PromptList();
			revision.Presence.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Transfer.Presence), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				_expectedDefaultPresence, _textualDifference, 
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_IvrNavigation()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER);
			revision.IvrNavigation = new PromptList();
			revision.IvrNavigation.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Transfer.IvrNavigation), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				_expectedDefaultIvrNavigation, _textualDifference, 
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_TransferNumber()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER);
			revision.TransferNumber = new PromptList();
			revision.TransferNumber.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Transfer.TransferNumber), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				_expectedDefaultTransferNumber, _textualDifference, 
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_Whisper()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			revision.Whisper = new PromptList();
			revision.Whisper.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Transfer.Whisper), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				_expectedDefaultWhisper, _textualDifference, 
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_CallerID()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER);
			revision.CallerID = new PromptList();
			revision.CallerID.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Transfer.CallerID), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				_expectedDefaultCallerID, _textualDifference, 
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_Intro()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			revision.Intro = new PromptList();
			revision.Intro.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Transfer.Intro), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				_expectedDefaultIntro, _textualDifference, 
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_Music()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			revision.Music = new PromptList();
			revision.Music.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Transfer.Music), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				_expectedDefaultMusic, _textualDifference, 
				DifferenceType.Changed);
		}
		
		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_WhisperLoopCount()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			revision.WhisperLoopCount = revision.WhisperLoopCount + 100;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Transfer.WhisperLoopCount), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(IntegerDifferenceResult), 
				_defaultWhisperLoopCount, revision.WhisperLoopCount, 
				DifferenceType.Changed);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Difference_PostAccept()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			revision.PostAccept = new PromptList();
			revision.PostAccept.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				false, 1);
			IPropertyDifferenceResult diffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(Transfer.PostAccept), 1);
			runner.CheckPropertyDifferenceResultChild(diffResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				_expectedDefaultPostAccept, _textualDifference, 
				DifferenceType.Changed);
		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ConfirmPropertySources()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource questionEntitySource = runner.CreateEntitySource(original, original.ID.ToString());

			runner.TestEntitySimilarityDetector(questionEntitySource, 
				typeof(TransferEntitySimilarityDetector), 12);
			runner.TestPropertySimilaritySource(questionEntitySource, 
				nameof(Transfer.TransferType), TransferType.TRANSFER,
				typeof(EnumeratedTypeSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource, 
				nameof(Transfer.TransferLabel), _defaultTransferLabel,
				typeof(EnumeratedStringSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource, 
				nameof(Transfer.Presence), _expectedDefaultPresence,
				typeof(FreeFormStringSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource, 
				nameof(Transfer.IvrNavigation), _expectedDefaultIvrNavigation,
				typeof(FreeFormStringSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource, 
				nameof(Transfer.TransferNumber), _expectedDefaultTransferNumber,
				typeof(FreeFormStringSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource, 
				nameof(Transfer.Whisper), _expectedDefaultWhisper,
				typeof(FreeFormStringSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource, 
				nameof(Transfer.CallerID), _expectedDefaultCallerID,
				typeof(FreeFormStringSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource, 
				nameof(Transfer.Intro), _expectedDefaultIntro,
				typeof(FreeFormStringSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource, 
				nameof(Transfer.Music), _expectedDefaultMusic,
				typeof(FreeFormStringSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource, 
				nameof(Transfer.WhisperLoopCount), _defaultWhisperLoopCount,
				typeof(IntegerSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource, 
				nameof(Transfer.PostAccept), _expectedDefaultPostAccept,
				typeof(FreeFormStringSimilarityDetector));
			runner.TestPropertySimilaritySource(questionEntitySource, 
				nameof(Transfer.LiveAgentApplication), _expectedLiveAgentApplication,
				typeof(EnumeratedStringSimilarityDetector));
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch_TransferTypeNormal()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Presence), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.IvrNavigation), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferNumber), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Whisper), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.CallerID), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Intro), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Music), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.WhisperLoopCount), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.PostAccept), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch_TransferTypeNormal_WhisperDifferent()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER);
			revision.Whisper = new PromptList();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Presence), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.IvrNavigation), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferNumber), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Whisper), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.CallerID), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Intro), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Music), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.WhisperLoopCount), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.PostAccept), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch_TransferTypeNormal_WhisperLoopCountDifferent()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER);
			revision.WhisperLoopCount = revision.WhisperLoopCount + 100;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Presence), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.IvrNavigation), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferNumber), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Whisper), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.CallerID), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Intro), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Music), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.WhisperLoopCount), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.PostAccept), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch_TransferTypeNormal_PresenceDifferent()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER);
			revision.Presence = new PromptList();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Presence), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.IvrNavigation), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferNumber), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Whisper), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.CallerID), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Intro), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Music), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.WhisperLoopCount), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.PostAccept), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch_TransferTypeNormal_PostAcceptDifferent()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER);
			revision.PostAccept = new PromptList();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Presence), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.IvrNavigation), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferNumber), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Whisper), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.CallerID), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Intro), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Music), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.WhisperLoopCount), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.PostAccept), EntitySimilarityAlgorithm.NoMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch_TransferTypeWhisper_PresenceDifferent()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER_WHISPER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER_WHISPER);
			revision.Presence = new PromptList();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Presence), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.IvrNavigation), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferNumber), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Whisper), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.CallerID), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Intro), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Music), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.WhisperLoopCount), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.PostAccept), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_ExactMatch_TransferTypeWhisper_PostAcceptDifferent()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER_WHISPER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER_WHISPER);
			revision.PostAccept = new PromptList();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Presence), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.IvrNavigation), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferNumber), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Whisper), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.CallerID), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Intro), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Music), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.WhisperLoopCount), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.PostAccept), EntitySimilarityAlgorithm.NoMatch);
		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_TransferTypeDifferent()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferType), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Presence), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.IvrNavigation), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferNumber), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Whisper), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.CallerID), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Intro), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Music), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.WhisperLoopCount), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.PostAccept), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_TransferLabelDifferent()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER);
			revision.TransferLabel = "";

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferLabel), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Presence), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.IvrNavigation), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferNumber), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Whisper), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.CallerID), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Intro), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Music), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.WhisperLoopCount), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.PostAccept), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_PresenceDifferent()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			revision.Presence = new PromptList();
//			revision.Presence.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Presence), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.IvrNavigation), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferNumber), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Whisper), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.CallerID), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Intro), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Music), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.WhisperLoopCount), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.PostAccept), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_IvrNavigationDifferent()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			revision.IvrNavigation = new PromptList();
//			revision.IvrNavigation.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Presence), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.IvrNavigation), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferNumber), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Whisper), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.CallerID), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Intro), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Music), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.WhisperLoopCount), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.PostAccept), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_TransferNumberDifferent()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER);
			revision.TransferNumber = new PromptList();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Presence), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.IvrNavigation), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferNumber), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Whisper), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.CallerID), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Intro), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Music), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.WhisperLoopCount), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.PostAccept), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_WhisperDifferent()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER_WHISPER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER_WHISPER);
			revision.Whisper = new PromptList();
//			revision.Whisper.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Presence), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.IvrNavigation), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferNumber), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Whisper), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.CallerID), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Intro), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Music), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.WhisperLoopCount), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.PostAccept), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_CallerIDDifferent()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER);
			revision.CallerID = new PromptList();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Presence), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.IvrNavigation), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferNumber), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Whisper), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.CallerID), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Intro), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Music), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.WhisperLoopCount), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.PostAccept), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_IntroDifferent()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			revision.Intro = new PromptList();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Presence), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.IvrNavigation), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferNumber), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Whisper), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.CallerID), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Intro), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Music), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.WhisperLoopCount), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.PostAccept), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_MusicDifferent()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			revision.Music = new PromptList();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Presence), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.IvrNavigation), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferNumber), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Whisper), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.CallerID), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Intro), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Music), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.WhisperLoopCount), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.PostAccept), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_WhisperLoopCountDifferent()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			revision.WhisperLoopCount = revision.WhisperLoopCount + 100;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Presence), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.IvrNavigation), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferNumber), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Whisper), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.CallerID), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Intro), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Music), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.WhisperLoopCount), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.PostAccept), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarities_NoMatch_PostAcceptDifferent()
		{
			Transfer original = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			Transfer revision = CreateDefaultTransfer(TransferType.TRANSFER_INTERACTIVE);
			revision.PostAccept = new PromptList();
//			revision.PostAccept.Add(new StaticPrompt(_textualDifference));

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource, 
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferType), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferLabel), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Presence), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.IvrNavigation), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.TransferNumber), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Whisper), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.CallerID), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Intro), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.Music), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.WhisperLoopCount), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Transfer.PostAccept), EntitySimilarityAlgorithm.NoMatch);
		}

	}
}
