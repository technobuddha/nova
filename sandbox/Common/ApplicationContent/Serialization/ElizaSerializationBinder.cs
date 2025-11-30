using System;
using System.Runtime.Serialization;

namespace Eliza.Nova.Common.ApplicationContent.Serialization
{
	public class ElizaSerializationBinder: SerializationBinder
	{
		public	override			Type				BindToType(string assmblyName, string typeName)
		{
			return KnownTypes.Lookup(typeName);
		}

		public override				void				BindToName(Type serializedType, out string assemblyName, out string typeName)
		{
			assemblyName	= null;
			typeName		= KnownTypes.TypeName(serializedType);

			if(typeName.StartsWith("UPGRADE"))
				typeName = typeName.Substring(7);
		}
	}
}
