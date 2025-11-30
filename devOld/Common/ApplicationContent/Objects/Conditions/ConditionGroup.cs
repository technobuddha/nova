using System;
using System.Collections.Generic;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.ApplicationContent.EntityVersionComparison.EntitySourceMakers;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Conditions
{
	[EntitySourceMaker(typeof(ConditionGroupEntitySourceMaker))]
	[DifferenceDetector(typeof(ConditionGroupEntityDifferenceDetector))]
	[SimilarityDetector]
	[JsonObject(MemberSerialization.OptIn)]
	public class ConditionGroup: Condition, IEquatable<ConditionGroup>
	{
		#region Constructors
		public ConditionGroup()
		:this( ConditionConjunction.UNKNOWN, new List<Condition>() )
		{
		}

		public ConditionGroup(ConditionConjunction conditionConjunction)
		:this( conditionConjunction, new List<Condition>() )
		{
		}

		public ConditionGroup(ConditionConjunction conditionConjunction, List<Condition> conditions)
		:base()
		{
			this.ConditionConjunction	= conditionConjunction;
			this.Conditions				= conditions;
		}
		#endregion

		#region Properties
		[DifferenceDetector]
		[SimilarityDetector]
		[JsonProperty]
		public	ConditionConjunction			ConditionConjunction						{ get; set; }

		// The ConditionGroup acts like a tree where child Conditions are child tree nodes
		// The ConditionGroupEntityDifferenceDetector knows how to convert this Conditions
		// property and all child ConditionExpressions and ConditionGroups into a tree
		// before running the TreeDifferenceAlgorithm on it to resolve differences.
		[JsonProperty]
		public	List<Condition>					Conditions									{ get; set; }
		#endregion

		#region Methods

		#endregion
		/// <summary>
		/// Builds a list of all Definition Names found in this condition.
		/// </summary>
		/// <param name="foundNames">Add all definitions found here. It will exclude duplicates automatically
		/// and allows adding null or blank names.</param>
		public override void	ScanDefinitions(UniqueDefinitionNames foundNames)
		{
			if (this.Conditions != null)
				foreach (var condition in Conditions)
					condition.ScanDefinitions(foundNames);
		}

		/// <summary>
		/// Determines if the condition evaluates as true or false using data supplied by 
		/// definitions found in the Resolver.
		/// </summary>
		/// <param name="resolver"></param>
		/// <returns></returns>
		public override bool Evaluate(DefinitionResolver resolver)
		{
			if (this.Conditions != null)
				switch (this.ConditionConjunction)
				{
					case ConditionConjunction.AND:
						foreach (var condition in this.Conditions)
							if (!condition.Evaluate(resolver))
								return false;
						return true;
					case ConditionConjunction.OR:
						foreach (var condition in this.Conditions)
							if (condition.Evaluate(resolver))
								return true;
						return false;
				}
			return false;
		}


	  #region IEquatable
	  public bool Equals(ConditionGroup other)
		{
			return	(base.Equals(other)																										) &&
					(this.ConditionConjunction.Equals(other.ConditionConjunction)															) &&
					(this.Conditions			== null	? other.Conditions			== null	:this.Conditions.EqualsList(other.Conditions)	);
		}
		#endregion
	}
}
