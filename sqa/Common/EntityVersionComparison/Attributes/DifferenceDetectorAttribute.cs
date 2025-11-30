using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors;
using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.Attributes
{
	/// <summary>
	/// Defines the DifferenceDetector type to use with the class or property.
	/// Also defines the optional ValueReader type used to get the value 
	/// passed into the Detector and to select the default Detector
	/// when DifferenceDetectorType is null.
	/// </summary>
	[System.AttributeUsage(AttributeTargets.Class | AttributeTargets.Property)]
	public class DifferenceDetectorAttribute : Attribute
	{
		public DifferenceDetectorAttribute()
		{
		}

		public DifferenceDetectorAttribute(Type differenceDetectorType)
		{
			this.DifferenceDetectorType = differenceDetectorType;
		}

		/// <summary>
		/// The DifferenceDetector type to use. If null,
		/// try to find a default based on the element type.
		/// </summary>
		public Type DifferenceDetectorType
		{
			get
			{
				return _differenceDetectorType;
			}
			set
			{
				if (typeof(IDifferenceDetector).IsAssignableFrom(value))
					_differenceDetectorType = value;
				else
					throw new ArgumentException("Type must implement IDifferenceDetector.");
			}
		}
		private Type _differenceDetectorType;

		/// <summary>
		/// The ValueReader type to use. If null,
		/// try to find a default based on the element type.
		/// </summary>
		/// <remarks>
		/// <para>It supports the DifferenceDetector in two ways:</para>
		/// <para>* The value passed into the Detector.</para>
		/// <para>* When the DifferenceDetectorType is null, the default
		/// type is based on ValueReader.ResultType if supplied.</para>
		/// </remarks>
		public Type ValueReaderType
		{
			get
			{
				return _ValueReaderType;
			}
			set
			{
				if (typeof(IValueReader).IsAssignableFrom(value))
					_ValueReaderType = value;
				else
					throw new ArgumentException("Type must implement IValueReader.");
			}
		}
		private Type _ValueReaderType;

		/// <summary>
		/// Retrieves the instance of ValueReader based on ValueReaderType.
		/// </summary>
		/// <returns>The instance or null.</returns>
		public IValueReader GetValueReader()
		{
			if (!_triedValueReader && (_valueReader == null))
			{
				_valueReader = this.ValueReaderType != null ?
					(IValueReader)Activator.CreateInstance(this.ValueReaderType) : null;
			}
			_triedValueReader = true;
			return _valueReader;
		}

		private IValueReader _valueReader;
		private bool _triedValueReader = false;

		/// <summary>
		/// Creates the DifferenceDetector for the given elementType.
		/// If DifferenceDetectorType is null, it uses a default from the factory.
		/// If ValueReaderType is setup and the type supplies a ResultType,
		/// that type is used instead of elementType to get the default.
		/// </summary>
		/// <param name="elementType"></param>
		/// <param name="factory"></param>
		/// <returns>The instance or null.</returns>
		public IDifferenceDetector GetDifferenceDetector(Type elementType, 
			DifferenceDetectorTypeMapFactory factory)
		{
			Type differenceDetectorType = DifferenceDetectorType;
			if (differenceDetectorType == null)
			{
				IValueReader valueReader = GetValueReader();
				Type resultType = elementType;
				Type temp;
				if ((valueReader != null) && valueReader.ResultType(out temp))
					resultType = temp;
				differenceDetectorType = factory.GetMappedType(resultType);
			}
			if (differenceDetectorType == null)
				throw new ArgumentException($"Could not find a default type for the DifferenceDetectorAttribute.");
			return (IDifferenceDetector)Activator.CreateInstance(differenceDetectorType);
		}
	}
}
