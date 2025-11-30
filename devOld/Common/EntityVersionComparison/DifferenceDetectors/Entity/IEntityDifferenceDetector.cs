using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// Difference Detector for entities.
	/// </summary>
	/// <remarks>
	/// <para>Its goal is to have a collection of properties and their Difference Detectors</para>
	/// </remarks>
	public interface IEntityDifferenceDetector : IDifferenceDetector
	{
		/// <summary>
		/// A list of Properties and their difference detectors.
		/// </summary>
		List<IPropertyDifferenceSource> Properties { get; }
	}
}
