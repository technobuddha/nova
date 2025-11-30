using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparisonTests
{
	/// <summary>
	/// The class LoopBlock varies in its property list
	/// depending on its LoopType property.
	/// When the LoopType property changes between versions,
	/// some properties are removed while others are added.
	/// This uses a custom EntityDifferenceDetector to select which 
	/// properties to include.
	/// </summary>
	[TestClass]
	public class EntitiesWithDifferentPropertyListTests
	{
// --- classes for the tests ------------------------------------
		[DifferenceDetector(typeof(LoopBlockEntityDifferenceDetector))]
		class LoopBlock
		{
			[KeyAttribute]
			public Guid ID { get; set; }

			[DifferenceDetector]
			public LoopType LoopType { get; set; }

			/// <summary>
			/// LoopType = ByCount.
			/// </summary>
			[DifferenceDetector]
			public int MaxCount { get; set; }

			/// <summary>
			/// LoopType = ByTime
			/// </summary>
			[DifferenceDetector]
			public string TimeLimit { get; set; }
		}
		enum LoopType
		{
			ByCount,
			ByTime
		}

		public class LoopBlockEntityDifferenceDetector : EntityDifferenceDetector
		{
			public LoopBlockEntityDifferenceDetector() : base()
			{
				this.IncludePropertyHandler = IncludeProperty;

				PrepareSupportedProperties();
			}

			/// <summary>
			/// Each LoopType has a list of the property names it supports.
			/// If LoopType is not here, it doesn't support any properties.
			/// </summary>
			private Dictionary<LoopType, List<string>> _supportedProperties;

			protected void PrepareSupportedProperties()
			{
				_supportedProperties = new Dictionary<LoopType, List<string>>();
				_supportedProperties.Add(LoopType.ByCount, 
					new List<string>() 
					{
						nameof(LoopBlock.MaxCount),
					});

				_supportedProperties.Add(LoopType.ByTime,
					new List<string>() // omits Presence and Post Accept
					{
						nameof(LoopBlock.TimeLimit),
					});
			}

			/// <summary>
			/// Determines the properties based on the LoopBlock.LoopType property.
			/// </summary>
			/// <param name="entitySource"></param>
			/// <param name="differenceSource"></param>
			/// <returns></returns>
			private bool IncludeProperty(IEntitySource entitySource, IPropertyDifferenceSource differenceSource)
			{
				LoopBlock loopBlock = entitySource.Entity as LoopBlock;
				if (loopBlock == null)
					return false;
				string propertyName = differenceSource.GetName();
				if (propertyName == nameof(LoopBlock.LoopType))
					return true;

				List<string> actionProperties = null;
				if (_supportedProperties.TryGetValue(loopBlock.LoopType, out actionProperties))
					if (actionProperties.Contains(propertyName))
						return true;
				return false;
			}
		}

// --- Tests --------------------------------------------------------
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Differences_Identical_LoopTypeCountBased()
		{
			LoopType origLoopType = LoopType.ByCount;
			LoopType revLoopType = LoopType.ByCount;
			int origCount = 1;
			int revCount = 1;
			string origTime = "10:20";
			string revTime = "10:20";
			Guid id = Guid.NewGuid();
			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new AttributeSuppliedEntitySourceMakerFactory());
			LoopBlock original = new LoopBlock() { ID = id };
			original.LoopType = origLoopType;
			original.MaxCount = origCount;
			original.TimeLimit = origTime;

			LoopBlock revision = new LoopBlock() { ID = id };
			revision.LoopType = revLoopType;
			revision.MaxCount = revCount;
			revision.TimeLimit = revTime;

			IEntitySource originalEntitySource = runner.CreateEntitySource(original, id.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, id.ToString());
			runner.TestEntityDifferenceDetector(originalEntitySource, 
				typeof(LoopBlockEntityDifferenceDetector), 3);
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.LoopType), origLoopType,
				typeof(EnumeratedTypeDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.MaxCount), origCount,
				typeof(IntegerDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.TimeLimit), origTime,
				typeof(EnumeratedStringDifferenceDetector));
			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Differences_Identical_LoopTypeCountBased_TimeDifferencesAreIgnored()
		{
			LoopType origLoopType = LoopType.ByCount;
			LoopType revLoopType = LoopType.ByCount;
			int origCount = 1;
			int revCount = 1;
			string origTime = "12:25";
			string revTime = "10:20";
			Guid id = Guid.NewGuid();
			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new AttributeSuppliedEntitySourceMakerFactory());
			LoopBlock original = new LoopBlock() { ID = id };
			original.LoopType = origLoopType;
			original.MaxCount = origCount;
			original.TimeLimit = origTime;

			LoopBlock revision = new LoopBlock() { ID = id };
			revision.LoopType = revLoopType;
			revision.MaxCount = revCount;
			revision.TimeLimit = revTime;

			IEntitySource originalEntitySource = runner.CreateEntitySource(original, id.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, id.ToString());
			runner.TestEntityDifferenceDetector(originalEntitySource, 
				typeof(LoopBlockEntityDifferenceDetector), 3);
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.LoopType), origLoopType,
				typeof(EnumeratedTypeDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.MaxCount), origCount,
				typeof(IntegerDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.TimeLimit), origTime,
				typeof(EnumeratedStringDifferenceDetector));
			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Differences_Identical_LoopTypeCountBased_IncludeNoChange()
		{
			LoopType origLoopType = LoopType.ByCount;
			LoopType revLoopType = LoopType.ByCount;
			int origCount = 1;
			int revCount = 1;
			string origTime = "10:20";
			string revTime = "10:20";
			Guid id = Guid.NewGuid();
			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new AttributeSuppliedEntitySourceMakerFactory());
			LoopBlock original = new LoopBlock() { ID = id };
			original.LoopType = origLoopType;
			original.MaxCount = origCount;
			original.TimeLimit = origTime;

			LoopBlock revision = new LoopBlock() { ID = id };
			revision.LoopType = revLoopType;
			revision.MaxCount = revCount;
			revision.TimeLimit = revTime;

			IEntitySource originalEntitySource = runner.CreateEntitySource(original, id.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, id.ToString());
			runner.TestEntityDifferenceDetector(originalEntitySource, 
				typeof(LoopBlockEntityDifferenceDetector), 3);
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.LoopType), origLoopType,
				typeof(EnumeratedTypeDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.MaxCount), origCount,
				typeof(IntegerDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.TimeLimit), origTime,
				typeof(EnumeratedStringDifferenceDetector));
			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				true, 2);
			var loopTypeDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.LoopType), 1);
			runner.CheckPropertyDifferenceResultChild(loopTypeDiffResult, 0,
				typeof(EnumeratedTypeDifferenceResult), 
				Convert.ToInt32(origLoopType), Convert.ToInt32(revLoopType), 
				DifferenceType.Unchanged);
			var loopCountDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.MaxCount), 1);
			runner.CheckPropertyDifferenceResultChild(loopCountDiffResult, 0,
				typeof(IntegerDifferenceResult), origCount, revCount, 
				DifferenceType.Unchanged);

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Differences_Identical_LoopTypeTimeBased()
		{
			LoopType origLoopType = LoopType.ByTime;
			LoopType revLoopType = LoopType.ByTime;
			int origCount = 1;
			int revCount = 1;
			string origTime = "10:20";
			string revTime = "10:20";
			Guid id = Guid.NewGuid();
			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new AttributeSuppliedEntitySourceMakerFactory());
			LoopBlock original = new LoopBlock() { ID = id };
			original.LoopType = origLoopType;
			original.MaxCount = origCount;
			original.TimeLimit = origTime;

			LoopBlock revision = new LoopBlock() { ID = id };
			revision.LoopType = revLoopType;
			revision.MaxCount = revCount;
			revision.TimeLimit = revTime;

			IEntitySource originalEntitySource = runner.CreateEntitySource(original, id.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, id.ToString());
			runner.TestEntityDifferenceDetector(originalEntitySource, 
				typeof(LoopBlockEntityDifferenceDetector), 3);
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.LoopType), origLoopType,
				typeof(EnumeratedTypeDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.MaxCount), origCount,
				typeof(IntegerDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.TimeLimit), origTime,
				typeof(EnumeratedStringDifferenceDetector));
			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestCategory("Differences")]
		[TestMethod]
		public void Differences_Identical_LoopTypeTimeBased_CountDifferencesAreIgnored()
		{
			LoopType origLoopType = LoopType.ByTime;
			LoopType revLoopType = LoopType.ByTime;
			int origCount = 1;
			int revCount = 2;
			string origTime = "10:20";
			string revTime = "10:20";
			Guid id = Guid.NewGuid();
			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new AttributeSuppliedEntitySourceMakerFactory());
			LoopBlock original = new LoopBlock() { ID = id };
			original.LoopType = origLoopType;
			original.MaxCount = origCount;
			original.TimeLimit = origTime;

			LoopBlock revision = new LoopBlock() { ID = id };
			revision.LoopType = revLoopType;
			revision.MaxCount = revCount;
			revision.TimeLimit = revTime;

			IEntitySource originalEntitySource = runner.CreateEntitySource(original, id.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, id.ToString());
			runner.TestEntityDifferenceDetector(originalEntitySource, 
				typeof(LoopBlockEntityDifferenceDetector), 3);
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.LoopType), origLoopType,
				typeof(EnumeratedTypeDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.MaxCount), origCount,
				typeof(IntegerDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.TimeLimit), origTime,
				typeof(EnumeratedStringDifferenceDetector));
			runner.RunDifferences(originalEntitySource, revisionEntitySource, false, 0);

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Differences_Identical_LoopTypeTimeBased_IncludeNoChange()
		{
			LoopType origLoopType = LoopType.ByTime;
			LoopType revLoopType = LoopType.ByTime;
			int origCount = 1;
			int revCount = 1;
			string origTime = "10:20";
			string revTime = "10:20";
			Guid id = Guid.NewGuid();
			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new AttributeSuppliedEntitySourceMakerFactory());
			LoopBlock original = new LoopBlock() { ID = id };
			original.LoopType = origLoopType;
			original.MaxCount = origCount;
			original.TimeLimit = origTime;

			LoopBlock revision = new LoopBlock() { ID = id };
			revision.LoopType = revLoopType;
			revision.MaxCount = revCount;
			revision.TimeLimit = revTime;

			IEntitySource originalEntitySource = runner.CreateEntitySource(original, id.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, id.ToString());
			runner.TestEntityDifferenceDetector(originalEntitySource, 
				typeof(LoopBlockEntityDifferenceDetector), 3);
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.LoopType), origLoopType,
				typeof(EnumeratedTypeDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.MaxCount), origCount,
				typeof(IntegerDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.TimeLimit), origTime,
				typeof(EnumeratedStringDifferenceDetector));
			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				true, 2);
			var loopTypeDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.LoopType), 1);
			runner.CheckPropertyDifferenceResultChild(loopTypeDiffResult, 0,
				typeof(EnumeratedTypeDifferenceResult), 
				Convert.ToInt32(origLoopType), Convert.ToInt32(revLoopType),
				DifferenceType.Unchanged);
			var loopTimeDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.TimeLimit), 1);
			runner.CheckPropertyDifferenceResultChild(loopTimeDiffResult, 0,
				typeof(EnumeratedStringDifferenceResult), origTime, revTime, 
				DifferenceType.Unchanged);

		}



		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Differences_Different_LoopTypeCountBased_DifferentCount()
		{
			LoopType origLoopType = LoopType.ByCount;
			LoopType revLoopType = LoopType.ByCount;
			int origCount = 1;
			int revCount = 2;
			string origTime = "10:20";
			string revTime = "10:20";
			Guid id = Guid.NewGuid();
			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new AttributeSuppliedEntitySourceMakerFactory());
			LoopBlock original = new LoopBlock() { ID = id };
			original.LoopType = origLoopType;
			original.MaxCount = origCount;
			original.TimeLimit = origTime;

			LoopBlock revision = new LoopBlock() { ID = id };
			revision.LoopType = revLoopType;
			revision.MaxCount = revCount;
			revision.TimeLimit = revTime;

			IEntitySource originalEntitySource = runner.CreateEntitySource(original, id.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, id.ToString());
			runner.TestEntityDifferenceDetector(originalEntitySource, 
				typeof(LoopBlockEntityDifferenceDetector), 3);
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.LoopType), origLoopType,
				typeof(EnumeratedTypeDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.MaxCount), origCount,
				typeof(IntegerDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.TimeLimit), origTime,
				typeof(EnumeratedStringDifferenceDetector));
			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				false, 1);
			var loopCountDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.MaxCount), 1);
			runner.CheckPropertyDifferenceResultChild(loopCountDiffResult, 0,
				typeof(IntegerDifferenceResult), origCount, revCount, 
				DifferenceType.Changed);

		}


		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Differences_Different_LoopType()
		{
			LoopType origLoopType = LoopType.ByCount;
			LoopType revLoopType = LoopType.ByTime;
			int origCount = 1;
			int revCount = 1;
			string origTime = "10:20";
			string revTime = "10:20";
			Guid id = Guid.NewGuid();
			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new AttributeSuppliedEntitySourceMakerFactory());
			LoopBlock original = new LoopBlock() { ID = id };
			original.LoopType = origLoopType;
			original.MaxCount = origCount;
			original.TimeLimit = origTime;

			LoopBlock revision = new LoopBlock() { ID = id };
			revision.LoopType = revLoopType;
			revision.MaxCount = revCount;
			revision.TimeLimit = revTime;

			IEntitySource originalEntitySource = runner.CreateEntitySource(original, id.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, id.ToString());
			runner.TestEntityDifferenceDetector(originalEntitySource,
				typeof(LoopBlockEntityDifferenceDetector), 3);
			runner.TestPropertyDifferenceSource(originalEntitySource,
				nameof(LoopBlock.LoopType), origLoopType,
				typeof(EnumeratedTypeDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource,
				nameof(LoopBlock.MaxCount), origCount,
				typeof(IntegerDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource,
				nameof(LoopBlock.TimeLimit), origTime,
				typeof(EnumeratedStringDifferenceDetector));
			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				false, 3);
			var loopTypeDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.LoopType), 1);
			runner.CheckPropertyDifferenceResultChild(loopTypeDiffResult, 0,
				typeof(EnumeratedTypeDifferenceResult), 
				Convert.ToInt32(origLoopType), Convert.ToInt32(revLoopType), 
				DifferenceType.Changed);
			var loopCountDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.MaxCount), 1);
			runner.CheckPropertyDifferenceResultChild(loopCountDiffResult, 0,
				typeof(IntegerDifferenceResult), origCount, 0, 
				DifferenceType.Removed);
			var loopTimeDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.TimeLimit), 1);
			runner.CheckPropertyDifferenceResultChild(loopTimeDiffResult, 0,
				typeof(EnumeratedStringDifferenceResult), "", revTime, 
				DifferenceType.Added);

		}
		
		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Differences_Different_LoopTypeTimeBased_DifferentTime()
		{
			LoopType origLoopType = LoopType.ByTime;
			LoopType revLoopType = LoopType.ByTime;
			int origCount = 1;
			int revCount = 1;
			string origTime = "12:25";
			string revTime = "10:20";
			Guid id = Guid.NewGuid();
			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new AttributeSuppliedEntitySourceMakerFactory());
			LoopBlock original = new LoopBlock() { ID = id };
			original.LoopType = origLoopType;
			original.MaxCount = origCount;
			original.TimeLimit = origTime;

			LoopBlock revision = new LoopBlock() { ID = id };
			revision.LoopType = revLoopType;
			revision.MaxCount = revCount;
			revision.TimeLimit = revTime;

			IEntitySource originalEntitySource = runner.CreateEntitySource(original, id.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, id.ToString());
			runner.TestEntityDifferenceDetector(originalEntitySource, 
				typeof(LoopBlockEntityDifferenceDetector), 3);
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.LoopType), origLoopType,
				typeof(EnumeratedTypeDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.MaxCount), origCount,
				typeof(IntegerDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.TimeLimit), origTime,
				typeof(EnumeratedStringDifferenceDetector));
			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				false, 1);
			var loopTimeDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.TimeLimit), 1);
			runner.CheckPropertyDifferenceResultChild(loopTimeDiffResult, 0,
				typeof(EnumeratedStringDifferenceResult), origTime, revTime, 
				DifferenceType.Changed);

		}

		[TestCategory("DifferenceAlgorithm")]
		[TestMethod]
		public void Differences_Different_AllProperties()
		{
			LoopType origLoopType = LoopType.ByTime;
			LoopType revLoopType = LoopType.ByCount;
			int origCount = 1;
			int revCount = 2;
			string origTime = "12:25";
			string revTime = "10:20";
			Guid id = Guid.NewGuid();
			EntitySourceTestRunner runner = new EntitySourceTestRunner(
				new AttributeSuppliedEntitySourceMakerFactory());
			LoopBlock original = new LoopBlock() { ID = id };
			original.LoopType = origLoopType;
			original.MaxCount = origCount;
			original.TimeLimit = origTime;

			LoopBlock revision = new LoopBlock() { ID = id };
			revision.LoopType = revLoopType;
			revision.MaxCount = revCount;
			revision.TimeLimit = revTime;

			IEntitySource originalEntitySource = runner.CreateEntitySource(original, id.ToString());
			IEntitySource revisionEntitySource = runner.CreateEntitySource(revision, id.ToString());
			runner.TestEntityDifferenceDetector(originalEntitySource, 
				typeof(LoopBlockEntityDifferenceDetector), 3);
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.LoopType), origLoopType,
				typeof(EnumeratedTypeDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.MaxCount), origCount,
				typeof(IntegerDifferenceDetector));
			runner.TestPropertyDifferenceSource(originalEntitySource, 
				nameof(LoopBlock.TimeLimit), origTime,
				typeof(EnumeratedStringDifferenceDetector));
			var diffResults = runner.RunDifferences(
				originalEntitySource, revisionEntitySource, 
				false, 3);
			var loopTypeDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.LoopType), 1);
			runner.CheckPropertyDifferenceResultChild(loopTypeDiffResult, 0,
				typeof(EnumeratedTypeDifferenceResult), 
				Convert.ToInt32(origLoopType), Convert.ToInt32(revLoopType), 
				DifferenceType.Changed);
			var loopCountDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.MaxCount), 1);
			runner.CheckPropertyDifferenceResultChild(loopCountDiffResult, 0,
				typeof(IntegerDifferenceResult), 0, revCount, 
				DifferenceType.Added);
			var loopTimeDiffResult = runner.FindPropertyDifferenceResult(
				diffResults, nameof(LoopBlock.TimeLimit), 1);
			runner.CheckPropertyDifferenceResultChild(loopTimeDiffResult, 0,
				typeof(EnumeratedStringDifferenceResult), origTime, "", 
				DifferenceType.Removed);

		}

	}
}
