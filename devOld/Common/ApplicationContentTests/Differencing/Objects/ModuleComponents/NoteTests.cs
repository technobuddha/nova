using Eliza.Nova.Common.EntityVersionComparison;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using Eliza.Nova.Common.EntityVersionComparisonTests;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.ApplicationContentTests.Differencing.Objects.ModuleComponents
{
	[TestClass]
	public class NoteTests
	{

//--- support functions --------------------------------------
		public NoteTests()
		{
			_defaultNoteString = new List<string>() { _expectedDefaultNoteString };
		}

		private Note CreateDefaultNote()
		{
			Guid id = Guid.NewGuid();
			Note note = new Note() { ID = id };
			note.NoteString = _defaultNoteString;
			note.InternalNote = _defaultInternal;
			note.ToDo = _defaultToDo;
			return note;
		}
		string _expectedDefaultNoteString = "NoteString";
		List<string> _defaultNoteString;
		bool _defaultInternal = false;
		bool _defaultToDo = false;
		string _textDifference = "DIFFERENCE";

//--- test cases ---------------------------------------------		

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_ConfirmPropertySources()
		{
			Note original = CreateDefaultNote();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource entitySource = runner.CreateEntitySource(original, original.ID.ToString());

			runner.TestEntityDifferenceDetector(entitySource, 
				typeof(EntityDifferenceDetector), 3);
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(Note.NoteString), _expectedDefaultNoteString,
				typeof(FreeFormStringDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(Note.InternalNote), _defaultInternal,
				typeof(BooleanDifferenceDetector));
			runner.TestPropertyDifferenceSource(entitySource, 
				nameof(Note.ToDo), _defaultToDo,
				typeof(BooleanDifferenceDetector));

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical()
		{
			Note original = CreateDefaultNote();
			Note revision = CreateDefaultNote();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_NoteString()
		{
			Note original = CreateDefaultNote();
			Note revision = CreateDefaultNote();
			revision.NoteString = new List<string>() { _textDifference };

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, 
				false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(differences, 
				nameof(Note.NoteString), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				_expectedDefaultNoteString, _textDifference, DifferenceType.Changed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_InternalNote()
		{
			Note original = CreateDefaultNote();
			Note revision = CreateDefaultNote();
			revision.InternalNote = !original.InternalNote;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());


			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, 
				false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(
				differences, nameof(Note.InternalNote), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(BooleanDifferenceResult), _defaultInternal, revision.InternalNote, 
				DifferenceType.Changed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Different_ToDo()
		{
			Note original = CreateDefaultNote();
			Note revision = CreateDefaultNote();
			revision.ToDo = !original.ToDo;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());


			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource,
				false, 1);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(
				differences, nameof(Note.ToDo), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(BooleanDifferenceResult), _defaultToDo, revision.ToDo, 
				DifferenceType.Changed);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Differences")]
		public void Differences_Identical_IncludeNoChange()
		{
			Note original = CreateDefaultNote();
			Note revision = CreateDefaultNote();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());


			var differences = runner.RunDifferences(originalEntitySource, revisionEntitySource, 
				true, 3);
			var propDifferenceResult = runner.FindPropertyDifferenceResult(
				differences, nameof(Note.NoteString), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult, 0,
				typeof(FreeFormStringDifferenceResult), 
				_expectedDefaultNoteString, _expectedDefaultNoteString,
				DifferenceType.Unchanged);
			var propDifferenceResult2 = runner.FindPropertyDifferenceResult(
				differences, nameof(Note.InternalNote), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult2, 0,
				typeof(BooleanDifferenceResult), 
				_defaultInternal, _defaultInternal, DifferenceType.Unchanged);
			var propDifferenceResult3 = runner.FindPropertyDifferenceResult(
				differences, nameof(Note.ToDo), 1);
			runner.CheckPropertyDifferenceResultChild(propDifferenceResult3, 0,
				typeof(BooleanDifferenceResult), 
				_defaultToDo, _defaultToDo, DifferenceType.Unchanged);

		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_ConfirmPropertySources()
		{
			Note original = CreateDefaultNote();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());

			IEntitySimilarityDetector detector = 
				runner.TestEntitySimilarityDetector(originalEntitySource, 
				typeof(EntitySimilarityDetector), 3);
			runner.TestPropertySimilaritySource(originalEntitySource, 
				nameof(Note.NoteString), _expectedDefaultNoteString,
				typeof(FreeFormStringSimilarityDetector));

			runner.TestPropertySimilaritySource(originalEntitySource, 
				nameof(Note.InternalNote), _defaultInternal,
				typeof(BooleanSimilarityDetector));
			runner.TestPropertySimilaritySource(originalEntitySource, 
				nameof(Note.ToDo), _defaultToDo,
				typeof(BooleanSimilarityDetector));
		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_Identical()
		{
			Note original = CreateDefaultNote();
			Note revision = CreateDefaultNote();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Note.NoteString), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Note.InternalNote), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Note.ToDo), EntitySimilarityAlgorithm.ExactMatch);
		}


		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_NoMatch_NoteString()
		{
			Note original = CreateDefaultNote();
			Note revision = CreateDefaultNote();
			revision.NoteString = new List<string>();

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Note.NoteString), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Note.InternalNote), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Note.ToDo), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_NoMatch_InternalNote()
		{
			Note original = CreateDefaultNote();
			Note revision = CreateDefaultNote();
			revision.InternalNote = !original.InternalNote;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Note.NoteString), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Note.InternalNote), EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Note.ToDo), EntitySimilarityAlgorithm.ExactMatch);
		}

		[TestMethod TestCategory("Object Comparison") TestCategory("Similarities")]
		public void Similarity_NoMatch_ToDo()
		{
			Note original = CreateDefaultNote();
			Note revision = CreateDefaultNote();
			revision.ToDo = !original.ToDo;

			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new EntitySourceMakerFactory());
			IEntitySource originalEntitySource = runner.CreateEntitySource(original, original.ID.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, revision.ID.ToString());

			runner.TestEntitySimilarityRating(originalEntitySource, revisionEntitySource,
				EntitySimilarityAlgorithm.NoMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Note.NoteString), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Note.InternalNote), EntitySimilarityAlgorithm.ExactMatch);
			runner.TestPropertySimilarityRating(originalEntitySource, revisionEntitySource,
				nameof(Note.ToDo), EntitySimilarityAlgorithm.NoMatch);
		}


	}
}
