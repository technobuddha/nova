using Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors.Value;
using Eliza.Nova.Common.EntityVersionComparison.Factories;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.DifferenceDetectors
{
	/// <summary>
	/// Maps an element type to an IDifferenceDetector type.
	/// Predefines the list from existing Value DifferenceDetectors.
	/// </summary>
	public class DifferenceDetectorTypeMapFactory : StrongTypeMapFactory<IDifferenceDetector>
	{
		/// <summary>
		/// Whwn assign, any type that is a class and has not been found 
		/// in the existing maps will be assigned the type.
		/// </summary>
		/// <value>
		/// <para>It defaults to EntityDifferenceDetector.</para>
		/// </value>
		public Type MapClassesToEntityDifferenceDetectorType
		{
			get
			{
				return _mapClassesToEntityDifferenceDetectorType;
			}
			set
			{
				if (typeof(IEntityDifferenceDetector).IsAssignableFrom(value))
					_mapClassesToEntityDifferenceDetectorType = value;
				else
					throw new ArgumentException("Type must implement IEntityDifferenceDetector.");
			}
		}
		private Type _mapClassesToEntityDifferenceDetectorType= typeof(EntityDifferenceDetector);

		/// <summary>
		/// Extended to support MapClassesToEntityDifferenceDetectorType
		/// </summary>
		/// <param name="sourceType"></param>
		/// <param name="throwOnNotFound">When true, if there is no match,
		/// throw an argumentexception.</param>
		/// <returns></returns>
		public override Type GetMappedType(Type sourceType, bool throwOnNotFound = false)
		{
			Type result = base.GetMappedType(sourceType);
			if (result == null)
			{
				Type nullableType = Nullable.GetUnderlyingType(sourceType);

				if (sourceType.IsEnum)
					return typeof(EnumeratedTypeDifferenceDetector);
				if (nullableType != null && nullableType.IsEnum)
					return typeof(EnumeratedTypeDifferenceDetector);


				if ((MapClassesToEntityDifferenceDetectorType != null) &&
					sourceType.IsClass && !sourceType.IsValueType &&
					(sourceType != typeof(string)))
					return MapClassesToEntityDifferenceDetectorType;

			}

			if (result == null && throwOnNotFound)
				throw new ArgumentException($"The type {sourceType.Name} is not registered with {this.GetType().Name}.");

			return result;
		}

		/// <summary>
		/// Creates an instance of the DifferenceDetector for the given entity type.
		/// </summary>
		/// <param name="sourceType"></param>
		/// <param name="throwWhenNotFound"></param>
		/// <returns>The instance or null when not found.</returns>
		public virtual IDifferenceDetector Create(Type sourceType, bool throwWhenNotFound = false)
		{
			Type type = GetMappedType(sourceType, throwWhenNotFound);
			if (type != null)
				return (IDifferenceDetector)Activator.CreateInstance(type);
			return null;
		}

		protected override void PrepopulateMap(Dictionary<Type, Tuple<Type, bool>> map)
		{
			map.Add(typeof(int), new Tuple<Type, bool>(typeof(IntegerDifferenceDetector), false));
			map.Add(typeof(double), new Tuple<Type, bool>(typeof(DoubleDifferenceDetector), false));
			map.Add(typeof(string), new Tuple<Type, bool>(typeof(EnumeratedStringDifferenceDetector), false));
			map.Add(typeof(bool), new Tuple<Type, bool>(typeof(BooleanDifferenceDetector), false));
			map.Add(typeof(DateTime), new Tuple<Type, bool>(typeof(DateTimeDifferenceDetector), false));
			map.Add(typeof(TimeSpan), new Tuple<Type, bool>(typeof(TimeSpanDifferenceDetector), false));
		}
	}
}
