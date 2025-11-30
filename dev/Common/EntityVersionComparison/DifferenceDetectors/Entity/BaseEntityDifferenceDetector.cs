using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.EntityVersionComparison.DifferenceResults;
using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// Difference detector for entities.
	/// </summary>
	/// <remarks>
	/// <para>Must populate its Properties collection with PropertyDifferenceSources.
	/// However, that can be done automatically if properties have
	/// the appropriate attributes.</para>
	/// </remarks>
	abstract public class BaseEntityDifferenceDetector : IEntityDifferenceDetector
	{
		/// <summary>
		/// Each Property whose value needs to be compared for differences 
		/// between original and revision entities.
		/// </summary>
		/// <remarks>
		/// <para>The list should only contain properties that need to be compared.</para>
		/// <para>The order of this list is used to build the output of DifferenceResults.</para>
		/// <para>When comparing two EntitySources, each may have a different
		/// list here because Entities contain more properties than are in use.
		/// The Entity may have one property that determines which subset of properties to 
		/// compare. When that property's value changes, the list here can be different.</para>
		/// </remarks>
		public List<IPropertyDifferenceSource> Properties
		{
			get { return _properties; }
		}
		private List<IPropertyDifferenceSource> _properties = new List<IPropertyDifferenceSource>();

		/// <summary>
		/// Adds the DifferenceResults found after comparing original and revision values.
		/// </summary>
		/// <param name="originalValue"></param>
		/// <param name="revisionValue"></param>
		/// <param name="includeNoChange">When true, if there are no differences,
		/// always add a DifferenceResult that indicates it.</param>
		/// <param name="factory">To create EntitySources on child entities.</param>
		/// <returns>A list of 0 or more differences. If IncludeNoChangeInProperties is true,
		/// <returns>A list of 0 or more DifferenceResults. If includeNoChange is true,
		/// and there were no changes, there should be an item reflecting NoChange.</returns>
		public abstract List<IDifferenceResult> Differences(object originalValue, object revisionValue, 
			bool includeNoChange, IEntitySourceMakerFactory factory);
	}
}
