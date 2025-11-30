using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// Describes a property, its value, and associated Difference Detector.
	/// </summary>
	/// <remarks>
	/// <para>By default, it gets the value from the entity passed
	/// into GetValue by using Reflection against the property name.</para>
	/// <para>Typically you will subclass PropertyDifferenceSource to 
	/// override its GetValue function.</para>
	/// </remarks>
	public class PropertyDifferenceSource : BasePropertyValue, IPropertyDifferenceSource
	{

		public PropertyDifferenceSource(Type entityType, string name,
			IDifferenceDetector differenceDetector,
			IValueReader valueReader = null) : base(entityType, name)
		{
			if (differenceDetector == null)
				throw new ArgumentNullException(nameof(differenceDetector));
			DifferenceDetector = differenceDetector;
			ValueReader = valueReader;
		}

		/// <summary>
		/// PropertyDescriptor gets the value. By using a PropertyDescriptor,
		/// the value can be customized.
		/// </summary>
		/// <param name="propertyDescriptor"></param>
		/// <param name="differenceDetector"></param>
		public PropertyDifferenceSource(PropertyDescriptor propertyDescriptor,
			IDifferenceDetector differenceDetector,
			IValueReader valueReader = null) : base(propertyDescriptor)
		{
			if (differenceDetector == null)
				throw new ArgumentNullException(nameof(differenceDetector));
			DifferenceDetector = differenceDetector;
			ValueReader = valueReader;
		}

		/// <summary>
		/// Targets unit tests. In live situations, the value should always
		/// be retrieved from the entity passed into GetValue.
		/// </summary>
		/// <param name="name"></param>
		/// <param name="value"></param>
		/// <param name="differenceDetector"></param>
		public PropertyDifferenceSource(string name, object value, 
			IDifferenceDetector differenceDetector) : base(name, value)
		{
			if (differenceDetector == null)
				throw new ArgumentNullException(nameof(differenceDetector));
			DifferenceDetector = differenceDetector;
		}


		/// <summary>
		/// The DifferenceDetector used to compare this value to the same property
		/// in another Entity.
		/// </summary>
		public IDifferenceDetector DifferenceDetector { get; private set; }

		/// <summary>
		/// When supplied, the GetValue function can use it to get the 
		/// value of the property.
		/// </summary>
		public IValueReader ValueReader { get; private set; }

		public override object GetValue(object entity)
		{
			object value = base.GetValue(entity);
			if (ValueReader != null)
				value = ValueReader.GetValue(value, entity, GetName());
			return value;
		}

		public override string ToString()
		{
			return GetName() + " Detector: " + 
				((DifferenceDetector != null) ?
				DifferenceDetector.ToString() : "[null]");
		}

	}
}
