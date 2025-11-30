using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors
{
	/// <summary>
	/// Describes a property, its value, and associated Similarity Detector.
	/// </summary>
	/// <remarks>
	/// <para>By default, it gets the value from the entity passed
	/// into GetValue by using Reflection against the property name.</para>
	/// <para>Typically you will subclass PropertySimilaritySource to 
	/// override its GetValue function.</para>
	/// </remarks>
	public class PropertySimilaritySource : BasePropertyValue, IPropertySimilaritySource
	{
		/// <summary>
		/// Standard constructor. It ensures that GetValue uses Reflection
		/// to get the value from the entity using the property name supplied.
		/// </summary>
		/// <param name="entityType"></param>
		/// <param name="propertyName"></param>
		/// <param name="similarityDetector"></param>
		public PropertySimilaritySource(Type entityType, string propertyName,
			IValueSimilarityDetector similarityDetector,
			IValueReader valueReader = null) : base(entityType, propertyName)
		{
			if (similarityDetector == null)
				throw new ArgumentNullException(nameof(similarityDetector));
			SimilarityDetector = similarityDetector;
			ValueReader = valueReader;
		}

		/// <summary>
		/// PropertyDescriptor gets the value. By using a PropertyDescriptor,
		/// the value can be customized.
		/// </summary>
		/// <param name="propertyDescriptor"></param>
		/// <param name="similarityDetector"></param>
		/// <param name="valueReader"></param>
		public PropertySimilaritySource(PropertyDescriptor propertyDescriptor,
			IValueSimilarityDetector similarityDetector,
			IValueReader valueReader = null) : base(propertyDescriptor)
		{
			if (similarityDetector == null)
				throw new ArgumentNullException(nameof(similarityDetector));
			SimilarityDetector = similarityDetector;
		}

		/// <summary>
		/// Targets unit tests. In live situations, the value should always
		/// be retrieved from the entity passed into GetValue.
		/// </summary>
		/// <param name="propertyName"></param>
		/// <param name="value"></param>
		/// <param name="similarityDetector"></param>
		public PropertySimilaritySource(string propertyName, object value, 
			IValueSimilarityDetector similarityDetector) : base(propertyName, value)
		{
			if (similarityDetector == null)
				throw new ArgumentNullException(nameof(similarityDetector));
			SimilarityDetector = similarityDetector;
		}


		/// <summary>
		/// The SimilarityDetector used to compare this value to the same property
		/// in another Entity.
		/// </summary>
		public IValueSimilarityDetector SimilarityDetector { get; private set; }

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
				((SimilarityDetector != null) ?
				SimilarityDetector.ToString() : "[null]");
		}

	}
}
