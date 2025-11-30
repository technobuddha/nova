using Newtonsoft.Json;
using Newtonsoft.Json.Serialization;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceResults
{

	/// <summary>
	/// Describes the difference between two values using a DifferenceType.
	/// </summary>
	//	[JsonConverter(typeof(ValueHoldingJsonConverter))]
	abstract public class BaseValueHoldingDifferenceResult<T> :
		BaseDifferenceTypeDifferenceResult, IValueHoldingDifferenceResult<T>
	{
		/// <summary>
		/// Constructor
		/// </summary>
		/// <param name="original">The original value.</param>
		/// <param name="revision">The revision value.</param>
		public BaseValueHoldingDifferenceResult(T original, T revision, DifferenceType differenceType)
			: base(differenceType)
		{
			Original = original;
			Revision = revision;
			DifferenceType = differenceType;
		}

		/// <summary>
		/// The original value.
		/// </summary>
		// handled selectively by ValueHoldingContractResolver		
		[JsonProperty]
		public T Original { get; private set; }

		/// <summary>
		/// The revision value.
		/// </summary>
		// handled selectively by ValueHoldingContractResolver		
		[JsonProperty]
		public T Revision { get; private set; }

		/// <summary>
		/// This is identical to Original. It targets Json output
		/// when the DifferenceType = Unchanged.
		/// </summary>
		// handled selectively by ValueHoldingContractResolver		
		[JsonProperty]
		public T Value { get { return Original; } }

		public object GetOriginal()
		{
			return Original;
		}

		public object GetRevision()
		{
			return Revision;
		}

		public override string ToString()
		{
			StringBuilder sb = new StringBuilder();
			sb.Append(base.ToString());
			sb.Append(" Original: ");
			if (Original != null)
				sb.Append(Original.ToString());
			else
				sb.Append("[null]");
			sb.Append(" Revision: ");
			if (Revision != null)
				sb.Append(Revision.ToString());
			else
				sb.Append("[null]");
			return sb.ToString();

		}
	}

#if true
	/// <summary>
	/// Use this ContractResolver with JsonConvert.SerializeObject.
	/// </summary>
	public class ValueHoldingContractResolver : DefaultContractResolver
	{
		public static readonly ValueHoldingContractResolver Singleton = new ValueHoldingContractResolver();

		protected override JsonProperty CreateProperty(MemberInfo member, MemberSerialization memberSerialization)
		{
			JsonProperty property = base.CreateProperty(member, memberSerialization);

			bool supportedType = typeof(IValueHoldingDifferenceResult).IsAssignableFrom(property.DeclaringType) &&
				typeof(IDifferenceTypeDifferenceResult).IsAssignableFrom(property.DeclaringType);
			if (supportedType)
			{
				switch (property.PropertyName)
				{
					case nameof(BaseValueHoldingDifferenceResult<object>.Original):
						property.ShouldSerialize =
							 instance =>
							 {
								 switch (((IDifferenceTypeDifferenceResult)instance).DifferenceType)
								 {
									 case DifferenceType.Changed:
									 case DifferenceType.Removed:
										 return true;
									 default:
										 return false;
								 }
							 };

						break;
					case nameof(BaseValueHoldingDifferenceResult<object>.Revision):
						property.ShouldSerialize =
							 instance =>
							 {
								 switch (((IDifferenceTypeDifferenceResult)instance).DifferenceType)
								 {
									 case DifferenceType.Changed:
									 case DifferenceType.Added:
										 return true;
									 default:
										 return false;
								 }
							 };

						break;
					case nameof(BaseValueHoldingDifferenceResult<object>.Value):
						property.ShouldSerialize =
							 instance =>
							 {
								 switch (((IDifferenceTypeDifferenceResult)instance).DifferenceType)
								 {
									 case DifferenceType.Unchanged:
										 return true;
									 default:
										 return false;
								 }
							 };

						break;
				}
			}

			return property;
		}
	}
#endif


}
