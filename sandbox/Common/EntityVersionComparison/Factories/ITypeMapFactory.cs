using System;

namespace Eliza.Nova.Common.EntityVersionComparison.Factories
{
	/// <summary>
	/// A factory that maps one type to another.
	/// </summary>
	/// <remarks>
	/// <para>Helps keep a list of types to use
	/// based on another type.</para>
	/// </remarks>
	public interface ITypeMapFactory
	{
		/// <summary>
		/// Adds to the map or if exists, replaces the mapping.
		/// </summary>
		/// <param name="sourceType">The source type</param>
		/// <param name="mappedType">The type to map it.</param>
		/// <param name="supportsSubclasses">When true, the source type will
		/// match to subclasses.</param>
		void Map(Type sourceType, Type mappedType, bool supportsSubclasses = false);

		/// <summary>
		/// Removes a mapped type.
		/// </summary>
		/// <param name="sourceType"></param>
		void Unmap(Type sourceType);

		/// <summary>
		/// Determines if the source type is mapped.
		/// </summary>
		/// <param name="sourceType"></param>
		/// <returns>True when mapped.</returns>
		bool IsMapped(Type sourceType);

		/// <summary>
		/// Gets the mapped type based on the type supplied.
		/// </summary>
		/// <param name="sourceType">Will alway exactly match the type,
		/// no subclass matching.</param>
		/// <param name="throwWhenNotFound">When true, if there is no match,
		/// throw an argumentexception.</param>
		/// <returns>The mapped type or null if no mapping exists.</returns>
		Type GetMappedType(Type sourceType, bool throwWhenNotFound = false);

	}
}