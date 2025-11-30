using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparisonTests
{
	/// <summary>
	/// An entity used for testing that has a Key property.
	/// </summary>
	public class KeyedEntity
	{
		public KeyedEntity(string key)
		{
			Key = key;
		}

		[KeyAttribute]
		public string Key { get; private set; }
	}
}
