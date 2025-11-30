using Eliza.Nova.Common.EntityVersionComparison.Factories;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.SimilarityDetectors
{

	/// <summary>
	/// Maps an element type to an ISimilarityDetector type.
	/// Predefines the list from existing Value SimilarityDetectors.
	/// </summary>
	public class SimilarityDetectorTypeMapFactory : StrongTypeMapFactory<ISimilarityDetector>
	{

		/// <summary>
		/// Whwn assign, any type that is a class and has not been found 
		/// in the existing maps will be assigned the type.
		/// </summary>
		/// <value>
		/// <para>It defaults to EntitySimilarityDetector.</para>
		/// </value>
		public Type MapClassesToEntitySimilarityDetectorType
		{
			get
			{
				return _mapClassesToEntitySimilarityDetectorType;
			}
			set
			{
				if (typeof(IEntitySimilarityDetector).IsAssignableFrom(value))
					_mapClassesToEntitySimilarityDetectorType = value;
				else
					throw new ArgumentException("Type must implement IEntitySimilarityDetector.");
			}
		}
		private Type _mapClassesToEntitySimilarityDetectorType = typeof(EntitySimilarityDetector);

		/// <summary>
		/// Extended to support MapClassesToEntitySimilarityDetectorType
		/// </summary>
		/// <param name="sourceType"></param>
		/// <param name="throwWhenNotFound">When true, if there is no match,
		/// throw an argumentexception.</param>
		/// <returns></returns>
		public override Type GetMappedType(Type sourceType, bool throwWhenNotFound = false)
		{
			Type result = base.GetMappedType(sourceType, false);
			if (result == null)
			{
				Type nullableType = Nullable.GetUnderlyingType(sourceType);
				if (sourceType.IsEnum)
					return typeof(EnumeratedTypeSimilarityDetector);
				if (nullableType != null && nullableType.IsEnum)
					return typeof(EnumeratedTypeSimilarityDetector);

				if ((MapClassesToEntitySimilarityDetectorType != null) &&
					sourceType.IsClass && !sourceType.IsValueType &&
					(sourceType != typeof(string)))
					return MapClassesToEntitySimilarityDetectorType;

			}
			if (result == null && throwWhenNotFound)
				throw new ArgumentException($"The type {sourceType.Name} is not registered with {this.GetType().Name}.");
			return result;
		}

		/// <summary>
		/// Creates an instance of the SimilartyDetector for the given entity type.
		/// </summary>
		/// <param name="sourceType"></param>
		/// <param name="throwWhenNotFound"></param>
		/// <returns>The instance or null when not found.</returns>
		public virtual ISimilarityDetector Create(Type sourceType, bool throwWhenNotFound = false)
		{
			Type type = GetMappedType(sourceType, throwWhenNotFound);
			if (type != null)
				return (ISimilarityDetector)Activator.CreateInstance(type);
			return null;
		}

		protected override void PrepopulateMap(Dictionary<Type, Tuple<Type, bool>> map)
		{
			map.Add(typeof(int), new Tuple<Type, bool>(typeof(IntegerSimilarityDetector), false));
			map.Add(typeof(double), new Tuple<Type, bool>(typeof(DoubleSimilarityDetector), false));
			map.Add(typeof(string), new Tuple<Type, bool>(typeof(EnumeratedStringSimilarityDetector), false));
			map.Add(typeof(bool), new Tuple<Type, bool>(typeof(BooleanSimilarityDetector), false));
			map.Add(typeof(DateTime), new Tuple<Type, bool>(typeof(DateTimeSimilarityDetector), false));
			map.Add(typeof(TimeSpan), new Tuple<Type, bool>(typeof(TimeSpanSimilarityDetector), false));
		}
	}
}
