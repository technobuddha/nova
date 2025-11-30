using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents
{
	/// <summary>
	/// Variant of ModuleCase for specific situations, where there is a single definition
	/// that holds a number. It is used to select from amongst the When clause Conditions,
	/// like an index into an array, where the index may start with either 0 or 1.
	/// It does NOT use the Otherwise feature. Child ConditionBlocks are replaced by 
	/// the SelectConditionBlock subclass.
	/// </summary>
	/// <remarks>
	/// <para>The Answering Machine assembly of the Outbound module always sets up an instance
	/// of this, where it defines a name for the instance as "Answering Machine".</para>
	/// </remarks>
	[EntitySourceMaker(typeof(ModuleSelectEntitySourceMaker))]
	[DifferenceDetector]
	[SimilarityDetector]
	[JsonObject(MemberSerialization.OptIn)]
	public class ModuleSelect : ModuleCase
	{
		public ModuleSelect()
		{
		}

		public ModuleSelect(string definitionName, List<ConditionBlock> whens = null) : base(whens, null)
		{
			this.DefinitionName = definitionName;
		}

		/// <summary>
		/// The Definition name to assign to the ConditionVariable property of all
		/// child SelectConditionBlock elements.
		/// Requires a value.
		/// </summary>
		/// <remarks>
		/// <para>Allows a definition name of type Parameter or DefinitionList (to allow for its Count). 
		/// The value retrieved from this definition is expected to be a number.</para>
		/// </remarks>
		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public string DefinitionName { get; set; }

		/// <summary>
		/// A label shown on all child SelectConditionBlocks in the UI and error handling.
		/// Requires a value
		/// </summary>
		/// <remarks>
		/// <para>It is not actually stored in any SelectConditionBlock. The UI engine
		/// just uses it to format labels. </para>
		/// <para>The final value shown to the user combines this value + Space + 
		/// the sequence count, starting at 1 (not InitialSequenceNumber).</para>
		/// </remarks>
		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public string Label { get; set; }

		/// <summary>
		/// The first number of the sequence, applied to the first entry in the When collection.
		/// </summary>
		/// <remarks>
		/// An integer from 0 on up that is the value for the first Condition
		/// </remarks>
		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public int InitialSequenceNumber { get; set; } = 1;

		/// <summary>
		/// Will only run once. If you change the When list, set InitedConditions to false.
		/// </summary>
		public override void InitConditions()
		{
			if (!this.InitedConditions)
			{
				this.InitedConditions = true;
				if (this.When != null)
					for (int i = 0; i < this.When.Count; i++)
					{
						((SelectConditionBlock) this.When[i]).InitCondition(this, i);
					}
			}
		}

		/// <summary>
		/// Internal flag that allows InitConditions to be rerun if changes were made to the When list.
		/// </summary>
		public bool InitedConditions { get; set; } = false;

		public override void	ScanDefinitions(UniqueDefinitionNames foundNames, bool includeChildren = true)
		{
			if (!String.IsNullOrEmpty(this.DefinitionName))
				foundNames.Add(this.DefinitionName, this);
		}

		#region IEquatable
		public bool Equals(ModuleSelect other)
		{
			return other != null && base.Equals(other) &&
				(this.DefinitionName == other.DefinitionName) &&
				(this.Label == other.Label)&&
				(this.InitialSequenceNumber == other.InitialSequenceNumber);
		}
		#endregion

	}
}
