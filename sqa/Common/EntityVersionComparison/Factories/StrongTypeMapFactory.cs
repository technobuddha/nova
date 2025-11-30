using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.Factories
{
	/// <summary>
	/// TypeMapFactory that has a specific type that all destinations
	/// must use.
	/// </summary>
	/// <typeparam name="T"></typeparam>
	public class StrongTypeMapFactory<T> : BaseTypeMapFactory
	{
		protected override bool IsValidDestinationType(Type destinationType)
		{
			return typeof(T).IsAssignableFrom(destinationType);
		}
	}
}
