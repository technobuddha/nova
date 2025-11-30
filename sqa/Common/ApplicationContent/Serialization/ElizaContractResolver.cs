using System;
using System.Collections.Generic;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;
using Newtonsoft.Json;
using Newtonsoft.Json.Serialization;

namespace Eliza.Nova.Common.ApplicationContent.Serialization
{
	class ElizaContractResolver : DefaultContractResolver
	{
		protected override List<MemberInfo> GetSerializableMembers(Type objectType)
		{
			 //Return properties that do NOT have the [Obsolete]
			 return base.GetSerializableMembers(objectType).Where(pi => !Attribute.IsDefined(pi, typeof(ObsoleteAttribute))).ToList<MemberInfo>();
		}
	}
}
