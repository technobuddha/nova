using Eliza.Nova.Common.EntityVersionComparison.EntityManagement;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers
{
	/// <summary>
	/// Creates EntitySources for specific entity types.
	/// </summary>
	public interface IEntitySourceMaker
	{
		/// <summary>
		/// Determines if the type is supported by this maker.
		/// </summary>
		/// <param name="entityType">The type to check.</param>
		/// <returns>When true, the type is supported.</returns>
		bool SupportsType(Type entityType);

		/// <summary>
		/// Creates the EntitySource required for the Entity type.
		/// </summary>
		/// <param name="entityType">The entity type that needs this EntitySourceMaker.
		/// SupportsType must return true to use it here.</param>
		/// <param name="entity">The entity itself.</param>
		/// <param name="factory">The factory to create EntitySourceMakers
		/// that will be used for creating child EntitySources of this entity.</param>
		/// <returns>An implementation of IEntitySource.</returns>
		IEntitySource Create(Type entityType, object entity, IEntitySourceMakerFactory factory);

		/// <summary>
		/// Resolves the Key, if it exists, on the entity.
		/// </summary>
		/// <param name="entity">The entity that may contain the key.</param>
		/// <param name="key">The resulting key if the function returns true
		/// or null if it returns false.</param>
		/// <returns>The key found or not.</returns>
		bool TryGetKey(object entity, out string key);

	}
}
