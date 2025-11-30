using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// Describes a property, its value, and associated Difference Detector.
	/// </summary>
	public interface IPropertyDifferenceSource : IPropertyValue
	{

		/// <summary>
		/// The DifferenceDetector used to compare this value to the same property
		/// in another Entity.
		/// </summary>
		IDifferenceDetector DifferenceDetector { get; }

		/// <summary>
		/// When supplied, the GetValue function can use it to get the 
		/// value of the property.
		/// </summary>
		IValueReader ValueReader { get; }

	}
}
