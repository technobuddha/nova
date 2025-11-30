using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.EntityManagement
{
	/// <summary>
	/// An entity source where the entity as an identity, Entity name and Key.
	/// </summary>
	public interface IIdentityEntitySource : IEntitySource, IEntityIdentity
	{
	}
}
