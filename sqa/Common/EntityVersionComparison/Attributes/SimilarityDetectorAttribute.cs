using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.Attributes
{
	/// <summary>
	/// Defines the SimilarityDetector type to use with the class or property.
	/// Also defines the optional ValueReader type used to get the value 
	/// passed into the Detector and to select the default Detector
	/// when SimilarityDetectorType is null.
	/// </summary>
	[System.AttributeUsage(AttributeTargets.Class | AttributeTargets.Property)]
	public class SimilarityDetectorAttribute : Attribute
	{
		public SimilarityDetectorAttribute()
		{
		}
		public SimilarityDetectorAttribute(Type similarityDetectorType)
		{
			this.SimilarityDetectorType = similarityDetectorType;
		}

		/// <summary>
		/// The SimilarityDetector type to use. If null,
		/// try to find a default based on the element type.
		/// </summary>
		public Type SimilarityDetectorType
		{
			get
			{
				return _similarityDetectorType;
			}
			set
			{
				if (typeof(ISimilarityDetector).IsAssignableFrom(value))
					_similarityDetectorType = value;
				else
					throw new ArgumentException("Type must implement ISimilarityDetector.");
			}
		}
		private Type _similarityDetectorType;

		/// <summary>
		/// The ValueReader type to use. If null,
		/// try to find a default based on the element type.
		/// </summary>
		/// <remarks>
		/// <para>It supports the SimilarityDetector in two ways:</para>
		/// <para>* The value passed into the Detector.</para>
		/// <para>* When the SimilarityDetectorType is null, the default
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
		/// Creates the SimilarityDetector for the given elementType.
		/// If SimilarityDetectorType is null, it uses a default from the factory.
		/// If ValueReaderType is setup and the type supplies a ResultType,
		/// that type is used instead of elementType to get the default.
		/// </summary>
		/// <param name="elementType"></param>
		/// <param name="factory"></param>
		/// <param name="paramsForConstructor"></param>
		/// <returns>The instance or null.</returns>
		public ISimilarityDetector GetSimilarityDetector(Type elementType, 
			SimilarityDetectorTypeMapFactory factory)
		{
			Type similarityDetectorType = SimilarityDetectorType;
			if (similarityDetectorType == null)
			{
				IValueReader valueReader = GetValueReader();
				Type resultType = elementType;
				Type temp;
				if ((valueReader != null) && valueReader.ResultType(out temp))
					resultType = temp;
				similarityDetectorType = factory.GetMappedType(resultType);
			}
			if (similarityDetectorType == null)
				throw new ArgumentException($"Could not find a default type for the SimilarityDetectorAttribute.");
			return (ISimilarityDetector)Activator.CreateInstance(similarityDetectorType);
		}
	}
}
