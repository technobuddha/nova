using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// Describes a property, its value, and associated Similarity Detector.
	/// </summary>
	public interface IPropertySimilaritySource : IPropertyValue
	{

		/// <summary>
		/// The SimilarityDetector used to compare this value to the same property
		/// in another Entity.
		/// </summary>
		IValueSimilarityDetector SimilarityDetector { get; }

		/// <summary>
		/// When supplied, the GetValue function can use it to get the 
		/// value of the property.
		/// </summary>
		IValueReader ValueReader { get; }

	}
}
