using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.Factories
{
	/// <summary>
	/// Exposes DetectorFactory properties.
	/// </summary>
	public interface IDetectorFactoryProperties
	{
		/// <summary>
		/// Provides defaults IDifferenceDetectors for various types.
		/// </summary>
		/// <remarks>
		/// <para>It is prepopulated with types already defined in this project for values.
		/// If you want to support it, add and remove items to it in the
		/// constructor of your IEntitySourceMaker subclass.</para>
		/// </remarks>
		DifferenceDetectorTypeMapFactory DifferenceDetectorTypeMapFactory { get; set; }
		
		/// <summary>
		/// Provides defaults ISimilarityDetectors for various types.
		/// </summary>
		/// <remarks>
		/// <para>It is prepopulated with types already defined in this project for values.
		/// If you want to support it, add and remove items to it in the
		/// constructor of your IEntitySourceMaker subclass.</para>
		/// </remarks>
		SimilarityDetectorTypeMapFactory SimilarityDetectorTypeMapFactory { get; set; }
	}
}
