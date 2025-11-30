using Eliza.Nova.Common.EntityVersionComparison.EntitySourceMakers;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.EntityVersionComparison.Attributes
{
	/// <summary>
	/// Identifies the type of an EntitySourceMaker to use with a class.
	/// </summary>
	[AttributeUsage(AttributeTargets.Class)]
	public class EntitySourceMakerAttribute : Attribute
	{

		public EntitySourceMakerAttribute()
		{
		}

		public EntitySourceMakerAttribute(Type entitySourceMakerTypeType)
		{
			this.EntitySourceMakerType = entitySourceMakerTypeType;
		}

		/// <summary>
		/// The EntitySourceMaker type to use. If null,
		/// try to find a default based on the element type.
		/// </summary>
		public Type EntitySourceMakerType
		{
			get
			{
				return _entitySourceMakerType;
			}
			set
			{
				if (typeof(IEntitySourceMaker).IsAssignableFrom(value))
					_entitySourceMakerType = value;
				else
					throw new ArgumentException("Type must implement IEntitySourceMaker.");
			}
		}
		private Type _entitySourceMakerType;
	}
}
